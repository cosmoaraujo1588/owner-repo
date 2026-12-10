/* Kairos - pipeline de midias do painel (navegador). Sem bibliotecas externas.
   Imagens: valida pelo conteudo, redimensiona sem cortar/distorcer, converte para WebP (banners) e gera miniatura.
   Videos: valida formato/tamanho, extrai poster e envia com barra de progresso. Envio DIRETO ao ImageKit (assinatura gerada no servidor)
   e conferencia da URL publica antes de devolver o resultado. */
(function (root) {
  "use strict";

  var LIMITS = {
    "banner-desktop": { w: 1920, h: 1080 },
    "banner-mobile": { w: 1080, h: 1920 },
    "banner-poster": { w: 1280, h: 1280 },
    "product-image": { w: 1600, h: 1600 },
    thumb: { w: 480, h: 480 }
  };
  var cfg = { authFetch: null, videoMaxMb: 30 };

  // ---------- puro (testavel em Node) ----------
  function sniff(bytes) {
    var b = bytes || [];
    if (b.length < 12) return "";
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
    if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
    if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "image/webp";
    if (b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70) {
      var brand = String.fromCharCode(b[8], b[9], b[10], b[11]);
      return brand === "qt  " ? "video/quicktime" : "video/mp4";
    }
    if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return "video/webm";
    return "";
  }
  function fit(w, h, maxW, maxH) {
    var scale = Math.min(1, maxW / w, maxH / h); // nunca amplia e nunca corta: so reduz mantendo a proporcao
    return { width: Math.max(1, Math.round(w * scale)), height: Math.max(1, Math.round(h * scale)), scale: scale };
  }
  // Converte bytes para texto em pedacos pequenos: String.fromCharCode.apply
  // com centenas de milhares de argumentos estoura a pilha ("Maximum call
  // stack size exceeded") e derrubava o envio de video no painel.
  function bytesToText(bytes) {
    var text = "";
    var CHUNK = 8192;
    for (var i = 0; i < bytes.length; i += CHUNK) {
      text += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(bytes.length, i + CHUNK)));
    }
    return text;
  }
  function codecOf(text) {
    if (/avc1/.test(text)) return "h264";
    if (/hvc1|hev1/.test(text)) return "hevc";
    if (/av01/.test(text)) return "av1";
    return "";
  }
  function extOf(type) { return { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "video/mp4": "mp4", "video/webm": "webm" }[type] || ""; }

  // ---------- fundo de produto automatico (puro, testavel em Node) ----------
  // Branco quase puro (JPEG deixa halo): todos os canais altos e proximos.
  function nearWhite(r, g, b) {
    return r >= 235 && g >= 235 && b >= 235 && Math.max(r, g, b) - Math.min(r, g, b) <= 18;
  }
  // Remove SO o branco conectado a borda (flood-fill/BFS a partir das bordas).
  // O branco DENTRO do produto (ex.: baba eletronica branca, caixa VB601) nao
  // e tocado, porque nao esta conectado a borda. Nao usar limiar global de
  // branco: ele apagava o branco de dentro do produto.
  // data: Uint8ClampedArray RGBA (modificado no lugar). Retorna
  // { applied, removed, removedRatio, borderWhiteRatio }.
  function floodRemoveWhiteBorder(data, width, height) {
    var n = width * height, i, o;
    if (!data || width < 3 || height < 3 || data.length < n * 4) return { applied: false, removed: 0, removedRatio: 0, borderWhiteRatio: 0 };
    var isBg = function (idx) {
      var p = idx * 4;
      return data[p + 3] < 10 || nearWhite(data[p], data[p + 1], data[p + 2]);
    };
    // Quanto da borda e fundo branco? Pouco branco na borda = foto ja com
    // fundo escuro/colorido: nao mexer.
    var border = 0, borderWhite = 0;
    for (i = 0; i < width; i++) { border += 2; if (isBg(i)) borderWhite++; if (isBg((height - 1) * width + i)) borderWhite++; }
    for (i = 1; i < height - 1; i++) { border += 2; if (isBg(i * width)) borderWhite++; if (isBg(i * width + width - 1)) borderWhite++; }
    var borderWhiteRatio = border ? borderWhite / border : 0;
    if (borderWhiteRatio < 0.25) return { applied: false, removed: 0, removedRatio: 0, borderWhiteRatio: borderWhiteRatio };
    var visited = new Uint8Array(n);
    var stack = [];
    var seed = function (idx) { if (!visited[idx] && isBg(idx)) { visited[idx] = 1; stack.push(idx); } };
    for (i = 0; i < width; i++) { seed(i); seed((height - 1) * width + i); }
    for (i = 0; i < height; i++) { seed(i * width); seed(i * width + width - 1); }
    var removed = 0;
    while (stack.length) {
      var idx = stack.pop();
      removed++;
      var x = idx % width, y = (idx - x) / width;
      if (x > 0) seed(idx - 1);
      if (x < width - 1) seed(idx + 1);
      if (y > 0) seed(idx - width);
      if (y < height - 1) seed(idx + width);
    }
    var removedRatio = removed / n;
    if (removedRatio > 0.95) return { applied: false, removed: 0, removedRatio: removedRatio, borderWhiteRatio: borderWhiteRatio }; // imagem quase toda branca: nao e foto de produto
    for (i = 0; i < n; i++) if (visited[i]) data[i * 4 + 3] = 0;
    // Suaviza a borda do recorte: pixel nao removido, vizinho do removido e
    // ainda esbranquicado (halo do JPEG) ganha transparencia parcial.
    for (i = 0; i < n; i++) {
      if (visited[i]) continue;
      var x = i % width, y = (i - x) / width;
      var adj = (x > 0 && visited[i - 1]) || (x < width - 1 && visited[i + 1]) || (y > 0 && visited[i - width]) || (y < height - 1 && visited[i + width]);
      if (!adj) continue;
      o = i * 4;
      var m = Math.min(data[o], data[o + 1], data[o + 2]);
      if (m >= 205 && data[o + 3] > 0) data[o + 3] = Math.max(0, Math.min(255, (255 - m) * 3));
    }
    return { applied: true, removed: removed, removedRatio: removedRatio, borderWhiteRatio: borderWhiteRatio };
  }

  // ---------- navegador ----------
  function head(file, n) { return file.slice(0, n).arrayBuffer().then(function (buf) { return new Uint8Array(buf); }); }
  function toBlob(canvas, type, q) { return new Promise(function (resolve) { canvas.toBlob(resolve, type, q); }); }
  function fail(message) { var e = new Error(message); e.userMessage = message; return e; }

  async function encode(bitmap, size, preferType, hasAlpha) {
    var canvas = document.createElement("canvas");
    canvas.width = size.width; canvas.height = size.height;
    var ctx = canvas.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, size.width, size.height);
    var blob = await toBlob(canvas, preferType, 0.86);
    if (blob && blob.type === preferType) return blob;
    // navegador sem codificador WebP: cai para PNG (com transparencia) ou JPEG
    var fallback = hasAlpha ? "image/png" : "image/jpeg";
    return toBlob(canvas, fallback, 0.88);
  }


  // Fundo diagonal preto/laranja da loja, igual ao dos cards e ao da camisa.
  function paintDiagonalBackground(ctx, w, h) {
    ctx.fillStyle = "#0b0b0c"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ff6a00";
    ctx.beginPath(); ctx.moveTo(w * 0.45, h); ctx.lineTo(w, h * 0.35); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ff8c28";
    ctx.beginPath(); ctx.moveTo(w * 0.55, h); ctx.lineTo(w, h * 0.55); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  }

  // Halo/sombra do produto (puro, testavel em Node): desfoca o canal alfa
  // do recorte (box blur separavel, raio r) para espalhar um brilho suave
  // em volta do produto, sem tocar no produto em si. O brilho laranja
  // #ffaa50 separa o produto preto do fundo preto; a sombra escura da
  // profundidade. Retorna Uint8ClampedArray de alfa desfocado.
  function boxBlurAlpha(alpha, width, height, r) {
    var n = width * height, i, x, y;
    if (!alpha || width < 3 || height < 3 || alpha.length < n || r < 1) return alpha ? alpha.slice(0, n) : new Uint8ClampedArray(n);
    var tmp = new Float32Array(n), out = new Uint8ClampedArray(n);
    var w = 2 * r + 1;
    for (y = 0; y < height; y++) {
      var row = y * width, sum = 0;
      for (x = -r; x <= r; x++) sum += alpha[row + Math.max(0, Math.min(width - 1, x))];
      for (x = 0; x < width; x++) {
        tmp[row + x] = sum / w;
        sum += alpha[row + Math.max(0, Math.min(width - 1, x + r + 1))] - alpha[row + Math.max(0, Math.min(width - 1, x - r))];
      }
    }
    for (x = 0; x < width; x++) {
      sum = 0;
      for (y = -r; y <= r; y++) sum += tmp[Math.max(0, Math.min(height - 1, y)) * width + x];
      for (y = 0; y < height; y++) {
        out[y * width + x] = Math.max(0, Math.min(255, sum / w));
        sum += tmp[Math.max(0, Math.min(height - 1, y + r + 1)) * width + x] - tmp[Math.max(0, Math.min(height - 1, y - r)) * width + x];
      }
    }
    return out;
  }
  // Monta um ImageData de cor unica (r,g,b) com o alfa desfocado do
  // recorte, multiplicado por strength (0..1). Usado para a sombra e o
  // brilho em volta do produto.
  function haloImageData(alpha, width, height, r, strength, cr, cg, cb) {
    var blurred = boxBlurAlpha(alpha, width, height, r);
    var n = width * height, d = new Uint8ClampedArray(n * 4), i;
    for (i = 0; i < n; i++) {
      d[i * 4] = cr; d[i * 4 + 1] = cg; d[i * 4 + 2] = cb;
      d[i * 4 + 3] = Math.max(0, Math.min(255, blurred[i] * strength));
    }
    return d;
  }

  // ---------- ampliacao do produto (puro, testavel em Node) ----------
  // O problema mais comum da foto do fornecedor nao e resolucao: e o
  // produto ocupar pouco espaco dentro da foto (muito fundo em volta).
  // Depois do recorte, o alfa que sobra e so o produto: a caixa que
  // envolve esse alfa diz o tamanho real do produto na foto.
  // Retorna {x, y, w, h} da caixa, ou null quando nao ha nada opaco.
  function alphaBoundingBox(alpha, width, height) {
    var n = width * height, i, x, y, a;
    if (!alpha || width < 1 || height < 1 || alpha.length < n) return null;
    var x0 = width, y0 = height, x1 = -1, y1 = -1;
    for (i = 0; i < n; i++) {
      if (alpha[i] <= 10) continue;
      x = i % width; y = (i - x) / width;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < 0) return null;
    return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }
  // Encaixa o produto (caixa w x h) no quadrado final, ocupando fill
  // (0.85 = 85%) do menor lado, sem cortar e sem distorcer. Retorna a
  // escala e onde desenhar o produto no canvas final.
  // @returns {{scale, destW, destH, dx, dy, fillBefore, fillAfter}}
  function fitProduct(boxW, boxH, canvasW, canvasH, fill) {
    var target = (fill || 0.85) * Math.min(canvasW, canvasH);
    var scale = target / Math.max(boxW, boxH);
    var destW = Math.max(1, Math.round(boxW * scale));
    var destH = Math.max(1, Math.round(boxH * scale));
    return {
      scale: scale, destW: destW, destH: destH,
      dx: Math.round((canvasW - destW) / 2), dy: Math.round((canvasH - destH) / 2),
      fillBefore: Math.max(boxW, boxH) / Math.min(canvasW, canvasH),
      fillAfter: Math.max(destW, destH) / Math.min(canvasW, canvasH)
    };
  }

  // Monta o canvas do produto com fundo preto/laranja + halo + produto
  // ampliado. Passos: recorta o fundo branco -> corta as margens
  // transparentes que sobraram (a caixa do alfa e o produto de verdade)
  // -> amplia o produto para ~85% do quadrado final, sem cortar nada ->
  // pinta o fundo diagonal e o halo em volta do produto ja ampliado.
  // Se a foto nao tiver fundo branco na borda, devolve o desenho
  // original sem trocar o fundo. Se o halo ou a ampliacao falhar, a
  // conversao do fundo continua sem eles. Ampliar nao cria detalhe que
  // nao existe na foto original: foto muito pequena fica maior e mais
  // legivel, mas nao fica mais nitida que o original.
  // @returns {{canvas: HTMLCanvasElement, backgroundConverted: boolean, enlarged: boolean, fillBefore: number, fillAfter: number}}
  function prepareProductCanvas(bitmap, size) {
    var canvas = document.createElement("canvas");
    canvas.width = size.width; canvas.height = size.height;
    var ctx = canvas.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, size.width, size.height);
    var info = { backgroundConverted: false, enlarged: false, fillBefore: 0, fillAfter: 0 };
    try {
      var img = ctx.getImageData(0, 0, size.width, size.height);
      var res = floodRemoveWhiteBorder(img.data, size.width, size.height);
      if (res.applied) {
        // Camada so com o produto recortado, ja ampliado para ~85%.
        var product = document.createElement("canvas");
        product.width = size.width; product.height = size.height;
        var pctx = product.getContext("2d");
        pctx.imageSmoothingQuality = "high";
        var n = size.width * size.height, alpha = new Uint8ClampedArray(n), i;
        for (i = 0; i < n; i++) alpha[i] = img.data[i * 4 + 3];
        var box = alphaBoundingBox(alpha, size.width, size.height);
        if (box) {
          var fit = fitProduct(box.w, box.h, size.width, size.height, 0.85);
          info.fillBefore = fit.fillBefore; info.fillAfter = fit.fillAfter;
          var src = document.createElement("canvas");
          src.width = size.width; src.height = size.height;
          src.getContext("2d").putImageData(img, 0, 0);
          // Margem de 1% da caixa para nao cortar a borda do produto.
          var pad = Math.max(1, Math.round(Math.max(box.w, box.h) * 0.01));
          var sx = Math.max(0, box.x - pad), sy = Math.max(0, box.y - pad);
          var sw = Math.min(size.width - sx, box.w + pad * 2), sh = Math.min(size.height - sy, box.h + pad * 2);
          var needsScale = fit.scale < 0.97 || fit.scale > 1.03;
          if (needsScale) info.enlarged = true;
          try { if (fit.scale > 1.05 && "filter" in pctx) pctx.filter = "contrast(1.03) saturate(1.02)"; } catch (e3) { /* filtro opcional */ }
          pctx.drawImage(src, sx, sy, sw, sh, fit.dx, fit.dy, fit.destW, fit.destH);
          try { pctx.filter = "none"; } catch (e4) { /* sem filtro */ }
        } else {
          pctx.putImageData(img, 0, 0);
        }
        ctx.clearRect(0, 0, size.width, size.height);
        paintDiagonalBackground(ctx, size.width, size.height);
        try {
          var pimg = pctx.getImageData(0, 0, size.width, size.height);
          var palpha = new Uint8ClampedArray(n);
          for (i = 0; i < n; i++) palpha[i] = pimg.data[i * 4 + 3];
          var layer = document.createElement("canvas");
          layer.width = size.width; layer.height = size.height;
          var lctx = layer.getContext("2d");
          // Sombra escura suave (raio menor, 45%) e brilho laranja (raio
          // maior, 55%): o produto preto nao se funde com o fundo preto.
          var shadow = new ImageData(haloImageData(palpha, size.width, size.height, 5, 0.45, 0, 0, 0), size.width, size.height);
          lctx.putImageData(shadow, 0, 0);
          ctx.drawImage(layer, 0, 0);
          var glow = new ImageData(haloImageData(palpha, size.width, size.height, 9, 0.55, 255, 170, 80), size.width, size.height);
          lctx.clearRect(0, 0, size.width, size.height);
          lctx.putImageData(glow, 0, 0);
          ctx.drawImage(layer, 0, 0);
        } catch (e2) { /* halo e opcional: fundo continua sem ele */ }
        ctx.drawImage(product, 0, 0);
        info.backgroundConverted = true;
      }
    } catch (e) { /* sem acesso aos pixels (ex.: canvas com restricao): segue com a foto original */ }
    return { canvas: canvas, backgroundConverted: info.backgroundConverted, enlarged: info.enlarged, fillBefore: info.fillBefore, fillAfter: info.fillAfter };
  }

  /** @returns {{blob,type,width,height,converted,thumb:{blob,type,width,height}|null,originalBytes:number}} */
  async function processImage(file, opts) {
    opts = opts || {};
    var purpose = opts.purpose || "product-image";
    if (!file || !file.size) throw fail("Selecione um arquivo de imagem valido.");
    if (file.size > 40 * 1024 * 1024) throw fail("Imagem muito grande (mais de 40 MB). Reduza antes de enviar.");
    var type = sniff(await head(file, 16));
    if (type !== "image/jpeg" && type !== "image/png" && type !== "image/webp") {
      throw fail("Formato nao aceito. Use uma imagem JPG, JPEG, PNG ou WebP (o conteudo do arquivo nao e uma dessas imagens).");
    }
    var bitmap;
    try { bitmap = await createImageBitmap(file); } catch (e) { throw fail("Nao foi possivel ler a imagem. O arquivo pode estar corrompido."); }
    var lim = LIMITS[purpose] || LIMITS["product-image"];
    var size = fit(bitmap.width, bitmap.height, lim.w, lim.h);
    var toWebp = purpose.indexOf("banner") === 0;
    // Produtos mantem JPG/PNG/WebP original (rastreadores sociais leem melhor JPG/PNG); banners viram WebP.
    var wanted = toWebp ? "image/webp" : type;
    // FUNDO AUTOMATICO (so produto): foto com fundo branco vira produto
    // recortado sobre o fundo diagonal preto/laranja da loja, com halo
    // laranja suave em volta (prepareProductCanvas). Banners e outras
    // finalidades nao passam por aqui. A miniatura usa a mesma imagem ja
    // convertida.
    var source = bitmap, bgConverted = false, enlarged = false, fillBefore = 0, fillAfter = 0;
    if (purpose === "product-image") {
      var prep = prepareProductCanvas(bitmap, size);
      source = prep.canvas; bgConverted = prep.backgroundConverted;
      enlarged = prep.enlarged; fillBefore = prep.fillBefore; fillAfter = prep.fillAfter;
    }
    var out = await encode(source, size, wanted, type !== "image/jpeg");
    var result;
    if (!out) throw fail("Falha ao processar a imagem.");
    if (!bgConverted && size.scale === 1 && out.size >= file.size && (!toWebp || type === "image/webp")) {
      result = { blob: file, type: type, width: size.width, height: size.height, converted: false, backgroundConverted: false, enlarged: false, fillBefore: 0, fillAfter: 0 };
    } else {
      result = { blob: out, type: out.type, width: size.width, height: size.height, converted: out.type !== type, backgroundConverted: bgConverted, enlarged: enlarged, fillBefore: fillBefore, fillAfter: fillAfter };
    }
    result.originalBytes = file.size;
    result.thumb = null;
    if (opts.thumb) {
      var ts = fit(bitmap.width, bitmap.height, LIMITS.thumb.w, LIMITS.thumb.h);
      var tb = await encode(source, ts, "image/webp", type !== "image/jpeg");
      if (tb) result.thumb = { blob: tb, type: tb.type, width: ts.width, height: ts.height };
    }
    if (bitmap.close) bitmap.close();
    return result;
  }

  function loadVideo(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), v = document.createElement("video");
      v.preload = "metadata"; v.muted = true; v.playsInline = true;
      var done = function (err) { if (err) { URL.revokeObjectURL(url); reject(err); } else resolve({ video: v, url: url }); };
      v.onloadedmetadata = function () { done(); };
      v.onerror = function () { done(fail("Nao foi possivel ler o video. Converta para MP4 (H.264) antes de enviar.")); };
      setTimeout(function () { done(fail("Tempo esgotado ao ler o video. Converta para MP4 (H.264) e tente novamente.")); }, 15000);
      v.src = url;
    });
  }

  /** Valida e inspeciona o video (sem converter). */
  async function inspectVideo(file, opts) {
    opts = opts || {};
    if (!file || !file.size) throw fail("Selecione um arquivo de video valido.");
    var type = sniff(await head(file, 16));
    if (type === "video/quicktime") throw fail("Arquivos .MOV nao sao aceitos. Converta para MP4 (H.264) e envie novamente.");
    if (type !== "video/mp4" && type !== "video/webm") throw fail("Formato de video nao aceito. Use MP4 (H.264) ou WebM.");
    var maxMb = opts.maxMb || cfg.videoMaxMb;
    if (file.size > maxMb * 1024 * 1024) throw fail("Video com " + (file.size / 1048576).toFixed(1) + " MB. O limite e " + maxMb + " MB: comprima o video (ex.: 1280x720, ate 8 Mbps) e tente de novo.");
    var warn = "";
    if (type === "video/mp4") {
      var first = bytesToText(await head(file, 262144));
      var tailBuf = new Uint8Array(await file.slice(Math.max(0, file.size - 262144)).arrayBuffer());
      var codec = codecOf(first) || codecOf(bytesToText(tailBuf));
      if (codec === "hevc" || codec === "av1") warn = "Este video usa " + (codec === "hevc" ? "HEVC (H.265)" : "AV1") + " e pode nao tocar em todos os navegadores. Prefira MP4 com H.264.";
    }
    var loaded = await loadVideo(file);
    var v = loaded.video, info = { type: type, duration: v.duration || 0, width: v.videoWidth, height: v.videoHeight, warning: warn, poster: null };
    try {
      v.currentTime = Math.min(1, (v.duration || 2) / 2);
      await new Promise(function (resolve) { v.onseeked = resolve; setTimeout(resolve, 4000); });
      if (v.videoWidth) {
        var s = fit(v.videoWidth, v.videoHeight, LIMITS["banner-poster"].w, LIMITS["banner-poster"].h);
        var c = document.createElement("canvas"); c.width = s.width; c.height = s.height;
        c.getContext("2d").drawImage(v, 0, 0, s.width, s.height);
        var pb = await toBlob(c, "image/webp", 0.82);
        if (pb) info.poster = { blob: pb, type: pb.type, width: s.width, height: s.height };
      }
    } catch (e) { /* poster e opcional */ }
    URL.revokeObjectURL(loaded.url);
    return info;
  }

  function authFetch(url, options) {
    if (!cfg.authFetch) throw new Error("Sessao do painel indisponivel.");
    return cfg.authFetch(url, options);
  }

  function postToImageKit(auth, blob, type, onProgress) {
    return new Promise(function (resolve, reject) {
      var fd = new FormData();
      fd.append("file", blob, auth.fileName);
      fd.append("fileName", auth.fileName);
      fd.append("folder", auth.folder);
      fd.append("signature", auth.signature);
      fd.append("expire", String(auth.expire));
      fd.append("token", auth.token);
      fd.append("publicKey", auth.publicKey);
      fd.append("useUniqueFileName", "false");
      var xhr = new XMLHttpRequest();
      xhr.open("POST", auth.uploadUrl);
      xhr.upload.onprogress = function (e) { if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100)); };
      xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300) {
          try { resolve(JSON.parse(xhr.responseText || "{}")); }
          catch (e) { resolve({}); }
        } else reject(new Error("ImageKit respondeu " + xhr.status));
      };
      xhr.onerror = function () { reject(new Error("Falha de rede ao enviar para o ImageKit")); };
      xhr.send(fd);
    });
  }

  async function legacyUpload(blob, purpose, name) {
    var fd = new FormData();
    fd.append("file", new File([blob], name + "." + extOf(blob.type), { type: blob.type }));
    fd.append("title", name); fd.append("purpose", purpose);
    var r = await authFetch("/api/upload", { method: "POST", body: fd });
    var d = await r.json().catch(function () { return {}; });
    if (!r.ok || !d.url) throw new Error(d.error || "Falha no envio");
    return { url: d.url, path: d.path };
  }

  /** Envia um Blob e SO retorna sucesso apos confirmar que a URL publica responde. */
  async function upload(blob, opts) {
    var purpose = opts.purpose, name = opts.name || "arquivo", type = blob.type;
    var signed = await authFetch("/api/upload?action=sign", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ purpose: purpose, name: name, contentType: type, size: blob.size }) });
    var sd = await signed.json().catch(function () { return {}; });
    if (!signed.ok) throw fail(sd.error || "O servidor recusou o envio do arquivo.");
    var path = sd.path, url = sd.publicUrl;
    try { await postToImageKit(sd, blob, type, opts.onProgress); }
    catch (err) {
      if (blob.size > 4 * 1024 * 1024) throw fail("Falha ao enviar o arquivo (" + err.message + "). Verifique a conexao e tente novamente.");
      var leg = await legacyUpload(blob, purpose, name); path = leg.path; url = leg.url; // arquivos pequenos: caminho alternativo
    }
    var vr = await authFetch("/api/upload?action=verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ path: path, size: blob.size }) });
    var vd = await vr.json().catch(function () { return {}; });
    if (!vr.ok || !vd.ok) throw fail("O arquivo foi enviado, mas a URL publica nao respondeu corretamente (" + (vd.status || "sem resposta") + "). O item NAO foi publicado; tente novamente.");
    if (opts.onProgress) opts.onProgress(100);
    return { url: vd.url || url, path: path, size: blob.size, type: type };
  }

  /** Fluxo completo de imagem: processa -> (original opcional) -> miniatura -> envia. */
  async function uploadImage(file, opts) {
    opts = opts || {};
    var purpose = opts.purpose || "product-image";
    var p = await processImage(file, { purpose: purpose, thumb: Boolean(opts.thumb) });
    var name = opts.name || "imagem";
    var main = await upload(p.blob, { purpose: purpose, name: name, onProgress: opts.onProgress });
    var out = { url: main.url, path: main.path, width: p.width, height: p.height, converted: p.converted, backgroundConverted: Boolean(p.backgroundConverted), bytes: p.blob.size, originalBytes: p.originalBytes, thumbUrl: "", originalUrl: "" };
    if (p.thumb) { try { out.thumbUrl = (await upload(p.thumb.blob, { purpose: "banner-thumb", name: name })).url; } catch (e) { /* miniatura e opcional */ } }
    if (opts.keepOriginal && p.converted && file.size <= 8 * 1024 * 1024) { try { out.originalUrl = (await upload(file, { purpose: "banner-original", name: name })).url; } catch (e) { /* recuperacao e opcional */ } }
    return out;
  }

  async function uploadVideo(file, opts) {
    opts = opts || {};
    var info = await inspectVideo(file, { maxMb: opts.maxMb });
    var up = await upload(file, { purpose: "banner-video", name: opts.name || "video", onProgress: opts.onProgress });
    var posterUrl = "";
    if (info.poster) { try { posterUrl = (await upload(info.poster.blob, { purpose: "banner-thumb", name: (opts.name || "video") + "-poster" })).url; } catch (e) { /* sem poster */ } }
    return { url: up.url, path: up.path, posterUrl: posterUrl, duration: info.duration, width: info.width, height: info.height, warning: info.warning, bytes: file.size };
  }

  var api = {
    LIMITS: LIMITS, sniff: sniff, fit: fit, codecOf: codecOf, extOf: extOf, nearWhite: nearWhite, floodRemoveWhiteBorder: floodRemoveWhiteBorder, boxBlurAlpha: boxBlurAlpha, haloImageData: haloImageData, alphaBoundingBox: alphaBoundingBox, fitProduct: fitProduct,
    bytesToText: bytesToText,
    configure: function (o) { Object.assign(cfg, o || {}); },
    processImage: processImage, inspectVideo: inspectVideo, upload: upload, uploadImage: uploadImage, uploadVideo: uploadVideo
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.KairosMedia = api;
}(typeof window !== "undefined" ? window : globalThis));
