import { GROUP_PLANNER_HTML } from "./group-planner-page.js";
import { getSupabase, isAdmin, sendJson, cleanText } from "../api/_supabase.js";

const SEGMENTS = new Set(["ofertas","compra-venda","casa-utilidades","beleza-acessorios","tecnologia","automotivo","marketplaces","outros"]);
const GROUP_STATUSES = new Set(["candidate","active","paused","rejected"]);
const POSTING = new Set(["allowed","approval_required","not_allowed","unknown"]);
const PRIORITIES = new Set(["A","B","C"]);
const TASK_STATUSES = new Set(["draft","ready","published","skipped","cancelled"]);

export function handleGroupPlannerPage(req, res) {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, max-age=0, must-revalidate");
  return res.status(200).send(GROUP_PLANNER_HTML);
}

export async function handleGroupPlanner(req, res) {
  if (!process.env.ADMIN_PASSWORD) return sendJson(res, 503, { error: "Proteção administrativa não configurada neste ambiente." });
  if (!isAdmin(req)) return sendJson(res, 401, { error: "Acesso administrativo necessário." });
  const db = getSupabase();
  if (!db) return sendJson(res, 503, { error: "Banco de dados indisponível." });

  try {
    if (req.method === "GET") {
      const [groups, tasks, products, metrics] = await Promise.all([
        db.from("kairos_fb_groups").select("*").order("priority").order("name"),
        db.from("kairos_fb_group_tasks").select("*").order("planned_at", { ascending: true }).limit(500),
        db.from("products").select("id,title,category,price,image_url,checkout_url,active").eq("active", true).order("title"),
        db.from("kairos_fb_group_metrics").select("*").order("measured_at", { ascending: false }).limit(500)
      ]);
      for (const result of [groups,tasks,products,metrics]) if (result.error) throw result.error;
      const groupMap = new Map((groups.data || []).map(g => [g.id,g]));
      const productMap = new Map((products.data || []).map(p => [p.id,p]));
      return sendJson(res, 200, {
        groups: groups.data || [],
        tasks: (tasks.data || []).map(t => ({ ...t, group: groupMap.get(t.group_id) || null, product: productMap.get(t.product_id) || null })),
        products: products.data || [],
        metrics: metrics.data || []
      });
    }

    if (req.method === "POST") {
      const body = await readBody(req);
      if (body.type === "group") {
        const name = cleanText(body.name, 180);
        const groupUrl = cleanText(body.group_url, 600);
        let parsed;
        try { parsed = new URL(groupUrl); } catch { return sendJson(res, 400, { error: "Informe um link válido do grupo." }); }
        if (!["facebook.com","www.facebook.com","m.facebook.com"].includes(parsed.hostname)) return sendJson(res, 400, { error: "O link precisa ser do Facebook." });
        if (!parsed.pathname.startsWith("/groups/")) return sendJson(res, 400, { error: "Use o endereço de um grupo do Facebook." });
        if (!name) return sendJson(res, 400, { error: "Nome do grupo obrigatório." });
        const payload = {
          name, group_url: groupUrl, segment: SEGMENTS.has(body.segment) ? body.segment : "outros",
          privacy: ["public","private"].includes(body.privacy) ? body.privacy : "unknown",
          members_count: Math.max(0, Number(body.members_count) || 0),
          posts_per_day_estimate: Math.max(0, Number(body.posts_per_day_estimate) || 0),
          membership_status: ["member","requested","not_joined","blocked"].includes(body.membership_status) ? body.membership_status : "not_joined",
          posting_permission: POSTING.has(body.posting_permission) ? body.posting_permission : "unknown",
          priority: PRIORITIES.has(body.priority) ? body.priority : "B",
          status: GROUP_STATUSES.has(body.status) ? body.status : "candidate",
          rules_summary: cleanText(body.rules_summary, 2000), notes: cleanText(body.notes, 2000),
          last_reviewed_at: body.reviewed ? new Date().toISOString() : null
        };
        const result = await db.from("kairos_fb_groups").upsert(payload, { onConflict: "group_url" }).select().single();
        if (result.error) throw result.error;
        return sendJson(res, 201, { group: result.data });
      }
      if (body.type === "task") {
        const groupId = cleanText(body.group_id, 80);
        const productId = cleanText(body.product_id, 120);
        const plannedAt = new Date(body.planned_at);
        if (!groupId || !productId || Number.isNaN(plannedAt.getTime())) return sendJson(res, 400, { error: "Grupo, produto e horário são obrigatórios." });
        const [group, product] = await Promise.all([
          db.from("kairos_fb_groups").select("id,status,membership_status,posting_permission").eq("id",groupId).maybeSingle(),
          db.from("products").select("id").eq("id",productId).eq("active",true).maybeSingle()
        ]);
        if (group.error || product.error) throw group.error || product.error;
        if (!group.data || !product.data) return sendJson(res, 400, { error: "Grupo ou produto não encontrado/ativo." });
        if (group.data.status !== "active" || group.data.membership_status !== "member" || !["allowed","approval_required"].includes(group.data.posting_permission)) {
          return sendJson(res, 409, { error: "Ative o grupo e confirme participação e permissão de publicação antes de criar tarefas." });
        }
        const localDay = plannedAt.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
        const dayStart = new Date(localDay + "T00:00:00-03:00");
        const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
        const existing = await db.from("kairos_fb_group_tasks").select("planned_at")
          .eq("group_id", groupId).eq("product_id", productId)
          .gte("planned_at", dayStart.toISOString()).lt("planned_at", dayEnd.toISOString())
          .not("status", "in", '("cancelled","skipped")');
        if (existing.error) throw existing.error;
        if ((existing.data || []).length >= 2) return sendJson(res, 409, { error: "Limite de duas divulgações deste produto por grupo no dia atingido." });
        if ((existing.data || []).some(item => Math.abs(new Date(item.planned_at).getTime() - plannedAt.getTime()) < 6 * 60 * 60 * 1000)) {
          return sendJson(res, 409, { error: "Mantenha pelo menos seis horas entre divulgações do mesmo produto no grupo." });
        }
        const idempotencyKey = [groupId,productId,plannedAt.toISOString()].join(":");
        const result = await db.from("kairos_fb_group_tasks").upsert({
          group_id: groupId, product_id: productId, planned_at: plannedAt.toISOString(),
          copy_text: cleanMultiline(body.copy_text, 5000), status: body.status === "ready" ? "ready" : "draft",
          idempotency_key: idempotencyKey, notes: cleanText(body.notes, 1000)
        }, { onConflict: "idempotency_key", ignoreDuplicates: true }).select().maybeSingle();
        if (result.error) throw result.error;
        return sendJson(res, 201, { task: result.data, duplicate: !result.data });
      }
      if (body.type === "metric") {
        const groupId = cleanText(body.group_id, 80);
        const metricType = cleanText(body.metric_type, 30);
        const allowedMetrics = new Set(["clicks","comments","reactions","leads","sales","other"]);
        const value = Math.max(0, Math.floor(Number(body.metric_value) || 0));
        if (!groupId || !allowedMetrics.has(metricType)) return sendJson(res, 400, { error: "Grupo ou indicador inválido." });
        const result = await db.from("kairos_fb_group_metrics").insert({
          group_id: groupId, metric_type: metricType, metric_value: value,
          notes: cleanText(body.notes, 1000), measured_at: body.measured_at ? new Date(body.measured_at).toISOString() : new Date().toISOString()
        }).select().single();
        if (result.error) throw result.error;
        return sendJson(res, 201, { metric: result.data });
      }
      return sendJson(res, 400, { error: "Tipo de registro inválido." });
    }

    if (req.method === "PATCH") {
      const body = await readBody(req);
      if (body.type === "group") {
        const id = cleanText(body.id, 80);
        if (!id) return sendJson(res, 400, { error: "Grupo não informado." });
        const patch = {};
        for (const key of ["status","priority","membership_status","posting_permission","privacy","segment"]) {
          if (body[key] !== undefined) {
            const allowed = {status:GROUP_STATUSES,priority:PRIORITIES,membership_status:new Set(["member","requested","not_joined","blocked"]),posting_permission:POSTING,privacy:new Set(["public","private","unknown"]),segment:SEGMENTS}[key];
            if (!allowed.has(body[key])) return sendJson(res,400,{error:"Valor inválido para "+key});
            patch[key] = body[key];
          }
        }
        if (body.reviewed) patch.last_reviewed_at = new Date().toISOString();
        if (body.notes !== undefined) patch.notes = cleanText(body.notes,2000);
        if (body.rules_summary !== undefined) patch.rules_summary = cleanText(body.rules_summary,2000);
        patch.updated_at = new Date().toISOString();
        const result = await db.from("kairos_fb_groups").update(patch).eq("id",id).select().single();
        if (result.error) throw result.error;
        return sendJson(res,200,{group:result.data});
      }
      if (body.type === "task") {
        const id = cleanText(body.id,80);
        if (!id || !TASK_STATUSES.has(body.status)) return sendJson(res,400,{error:"Tarefa ou status inválido."});
        const patch = { status: body.status, updated_at: new Date().toISOString() };
        if (body.posted_url !== undefined) patch.posted_url = cleanText(body.posted_url,1000);
        if (body.status === "published") patch.posted_at = new Date().toISOString();
        if (body.notes !== undefined) patch.notes = cleanText(body.notes,1000);
        const result = await db.from("kairos_fb_group_tasks").update(patch).eq("id",id).select().single();
        if (result.error) throw result.error;
        return sendJson(res,200,{task:result.data});
      }
      return sendJson(res,400,{error:"Tipo de atualização inválido."});
    }

    if (req.method === "DELETE") {
      const body = await readBody(req);
      if (body.type === "task" && body.id) {
        const result = await db.from("kairos_fb_group_tasks").delete().eq("id",cleanText(body.id,80));
        if (result.error) throw result.error;
        return sendJson(res,200,{success:true});
      }
      if (body.type === "group" && body.id) {
        const result = await db.from("kairos_fb_groups").delete().eq("id",cleanText(body.id,80)).select("id").maybeSingle();
        if (result.error) throw result.error;
        return sendJson(res,200,{success:Boolean(result.data)});
      }
      return sendJson(res,400,{error:"Registro inválido para exclusão."});
    }
    res.setHeader("Allow","GET, POST, PATCH, DELETE");
    return sendJson(res,405,{error:"Método não permitido."});
  } catch (error) {
    return sendJson(res,500,{error:error.message || "Erro interno ao processar a central de grupos."});
  }
}

function cleanMultiline(value, limit = 5000) {
  return String(value ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F<>]/g, "")
    .trim()
    .slice(0, limit);
}

function readBody(req) {
  return new Promise((resolve,reject) => {
    let raw = "";
    req.on("data",chunk => {
      raw += chunk;
      if (raw.length > 1000000) reject(new Error("Requisição muito grande."));
    });
    req.on("end",() => {
      try { resolve(JSON.parse(raw || "{}")); } catch { resolve({}); }
    });
    req.on("error",reject);
  });
}
