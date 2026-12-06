# Repaginação Kairós Shopping — preto com laranja (branch `repaginacao-preto-laranja`)

> **Status:** mudanças prontas localmente nesta branch, para revisão. **Nada foi
> publicado:** nenhum push, nenhum merge na `main`, nenhum deploy. O site no ar
> continua exatamente como estava até alguém aprovar e publicar esta branch.

## Resumo do que o Araujo pediu

1. Repaginação visual completa, preto com laranja, nível profissional estilo
   americano de e-commerce (como a prévia aprovada), com foco em conversão
   só no visual: layout bonito, navegação viável, hierarquia clara, busca e
   departamentos fáceis, cards que vendem.
2. Tirar a repetição de categorias (topo + meio da home + lateral do catálogo):
   **uma só navegação de departamentos.**
3. Painel `/admin` melhorado **só em design e usabilidade** — nenhuma função
   removida.
4. Google Analytics: separar robô de humano; o brasileiro precisa aparecer em
   tempo real e não se perder no meio de tráfego estrangeiro.
5. Pasta `public/` duplicada: decidir remover ou sincronizar.
6. Loja fluida e interativa, não estática: banner rotativo, faixa do topo mais
   viva, hover nos cards, filtros/busca responsivos, carrosséis de produtos.

## Arquivos alterados (nesta branch)

| Arquivo | O que mudou |
|---|---|
| `theme-kairos.css` **(novo)** | **Tema central único** — variáveis preto/laranja (`--kairos-ink #0b0b0c`, `--kairos-orange #ff6a00`, dourado `#d9a441`), header preto, botões laranja, cards com hover, carrosséis, faixa do topo animada, e o tema do painel. Carrega por último na loja e no painel; os CSS antigos (`styles.css`, `premium-store.css`, `visual-upgrade.css`, `store.css`) continuam lá, mas o tema vence por cascata. Não duplicar estas variáveis em outro arquivo. |
| `index.html` | Carrega `theme-kairos.css`; menu do topo virou “Todos os departamentos”; **seção “Categorias principais” do meio removida**; trilho de subcategorias movido para dentro do catálogo; atalho mobile “Categorias” agora aponta para Produtos. |
| `app.js` | `renderCategories()` sem o trilho só renderiza subcategorias; atalho mobile “Departamentos”; `isBotSession()` + guarda em `trackEvent()` (robô não conta visita/clique); atalhos antigos `#categorias` remapeados para `#produtos`. |
| `public/index.html` | Mesmo tema; seção de categorias (oculta) removida; **Meta Pixel adicionado** — as páginas de produto não tinham Pixel, só a home. |
| `public/app.js` | Mesmas mudanças do `app.js` da raiz; **lateral do catálogo sem a lista “Departamentos”** (só Preço e Entrega). |
| `admin.html` e `public/admin.html` | Carregam `theme-kairos.css` (só visual do painel). |
| `admin-insights.js` e `public/admin-insights.js` | Gráficos em laranja (antes azul); bloco GA4 com **Brasil separado** (sessões, usuários, engajadas, % do total) + aviso do filtro de robô do GA4. |
| `api/_insights.js` | `uaClass()`: navegador embutido de WhatsApp/Telegram/Facebook/Instagram **com motor Mozilla/5.0 agora é humano** (antes caía em “bot” porque o regex tinha “whatsapp”); `aggregate()` exclui eventos marcados `payload.ua_class === "bot"`. |
| `api/events.js` | Grava `ua_class` no payload de todo evento (sem guardar o User-Agent); “online agora” exclui robôs declarados. |
| `api/_ga4.js` | `gaReport()` passa a devolver `brazil: { sessions, users, engaged, share }` (consulta filtrada por país = Brazil). Nada de credencial nova; usa as mesmas variáveis de ambiente. |
| `REPAGINACAO.md` | Este documento. |

## O que mudou, por parte

### Loja — visual americano, preto com laranja
- Header preto, busca com botão laranja, navegação de departamentos escura com
  menu suspenso, botões “Comprar agora” em gradiente laranja, preços em destaque,
  selo de frete grátis em verde, rodapé preto.
- **Fluidez:** transições suaves em botões, cards, links e filtros (0,18–0,25 s,
  curva suave); nada recarrega a página à toa — filtros, busca, departamentos e
  paginação já eram em JS e continuam; respeita `prefers-reduced-motion`.
- **Interatividade:** banner principal rotativo (carrossel de banners do painel,
  troca a cada 5 s, com fade e zoom suave no hover, centralizado); faixa do topo
  com brilho animado e pausa no hover, sem poluir; cards levantam e a foto dá
  zoom no hover; **Mais vendidos, Ofertas relâmpago e Produtos com vídeo viraram
  carrosséis horizontais** com rolagem por arrastar/scroll-snap; o catálogo
  continua em grade para o cliente ver tudo; busca com sugestões e foco laranja.

### Categorias — uma navegação só
- **Antes:** menu “Todas as categorias” no topo + seção “Categorias principais”
  no meio + (na vitrine `public/`) lista “Departamentos” na lateral do catálogo.
- **Depois:** só o menu do topo (dropdown com departamentos e subcategorias +
  atalhos rápidos). Subcategorias continuam como filtro fino dentro do catálogo.
  Os 10 departamentos, os 33 produtos, nomes, preços, preços antigos, fotos,
  slugs e links continuam os mesmos — nada de dado mudou.

### Painel `/admin` — só design e usabilidade
- Sidebar preta com item ativo em gradiente laranja e grupos com título dourado;
  cartões de métrica com topo laranja; tabelas com cabeçalho sublinhado de laranja
  e linha em destaque no hover; inputs com foco laranja; gráficos de desempenho
  em laranja/âmbar/verde; KPIs do GA4 com o Brasil em destaque.
- **Nenhuma seção removida:** Dashboard, Leads, Produtos, Categorias,
  Associações, Visitantes ao vivo, Desempenho e conversão, Relatórios em Tempo
  Real, Banners, Conversão e Campanhas, Marketing e Tráfego Pago, Páginas
  Institucionais, Avaliações, Configurações. Login, APIs e credenciais intactos.

### Analytics — robô x humano x Brasil
- **Achado principal:** o `uaClass()` marcava como robô qualquer User-Agent com
  “whatsapp” — ou seja, o brasileiro que abria o link **dentro do WhatsApp**
  (navegador embutido, motor Mozilla/5.0) sumia dos relatórios, e sobravam os
  rastreadores declarados (Googlebot, Meta, etc., hospedados nos EUA/Europa).
  Corrigido nos dois lados: no navegador (`isBotSession()` em `app.js`) e no
  servidor (`uaClass()` em `api/_insights.js`).
- Robôs declarados/headless não gravam mais eventos na loja (`trackEvent()`),
  e os eventos antigos marcados como bot são excluídos dos relatórios de
  período. Linhas antigas sem a marca continuam contando (não se apaga
  histórico).
- O GA4 no painel agora mostra o **Brasil isolado** (sessões, usuários,
  engajadas e % do total), em vez de o Brasil se perder numa lista dominada por
  EUA/Rússia/Europa.
- **O que código NÃO resolve (falta fazer no painel do Google):**
  1. No GA4, ir em **Admin → Configurações de dados → Coleta de dados** e
     ativar **“Excluir todo o tráfego de robôs e spiders conhecidos”** (o GA4
     não filtra isso sozinho por padrão em todas as contas).
  2. Em **Admin → Configurações de dados → Filtros de dados**, criar um filtro
     de **tráfego interno** com o IP da loja/escritório, para as suas próprias
     visitas e as da equipe não contarem como cliente.
  3. Conferir se a conta de serviço do GA4 tem acesso de **Leitor** à
     propriedade 540539657 e se a **Analytics Data API** está ativada — sem isso
     o bloco GA4 do painel mostra “Integração ainda não configurada”.
  4. O campo “Google Analytics” do painel (Marketing) hoje é só um campo
     gravado; o `gtag` do site continua fixo em `G-M3PTCCK08X` no código. Se um
     dia trocar o ID, tem que trocar no código também.
- `gtag` confirmado em: home (`index.html`), `public/index.html` (template das
  páginas de produto — logo, **as páginas `/produto/<slug>` têm GA4 e Pixel**),
  `carrinho.html`, `sobre.html` e páginas institucionais
  (`api/institutional-page.js`). Nenhuma página gerada estava sem GA.

### Pasta `public/` — NÃO removida (decisão justificada)
- `api/product-page.js` lê **`public/index.html`** como template de toda página
  `/produto/<slug>`. Apagar `public/` **quebraria todas as páginas de produto**.
- Além disso, `public/` é a vitrine mais nova (visual preto, `store.css`,
  menu de departamentos com dropdown, hero com destaques) e a raiz é a vitrine
  mais antiga (clara). A home usa a raiz; o produto usa `public/`.
- Decisão: **manter e sincronizar** — as mesmas mudanças foram aplicadas nos
  dois lados (tema, remoção de categorias, Pixel, guarda de robô, painel), e o
  `theme-kairos.css` da raiz é referenciado também por `public/index.html`.
- Pendência futura (não feita aqui para não arriscar a loja): unificar de vez
  raiz e `public/` num só conjunto de arquivos e fazer `product-page.js` ler o
  template da raiz. Isso exige testar o deploy com cuidado, porque muda qual
  arquivo o Vercel serve em `/`.

## O que NÃO mudou
- Slugs, URLs (`/produto/<slug>`, `/admin`, `/carrinho`, institucionais),
  nomes, preços, preços antigos, fotos originais, descrições e checkout externo
  (`Comprar agora` → `pay.kaiross.com.br` por produto). Nenhum dado do Supabase
  foi tocado; nenhum produto, categoria, banner ou avaliação foi editado.
- Lógica de login do painel, APIs (`/api/catalog`, `/api/events`, `/api/leads`,
  `/api/config`), variáveis de ambiente e credenciais. Nenhuma chave exposta.
- `vercel.json`, `package.json`, `supabase/`, `data/seed-products.js`.

## Como testar localmente (antes de publicar)
```bash
cd ~/workspace/owner-repo
git status            # deve mostrar a branch repaginacao-preto-laranja
git diff --stat       # lista dos arquivos acima
npm run build         # só imprime "Kairos static build ready"
npx vercel dev        # ou: python3 -m http.server 8000 (só a parte estática;
                      # /api/* precisa do vercel dev)
```
Checklist visual:
1. Home: header preto, faixa “Frete grátis” animada, menu “Todos os
   departamentos” no topo, **sem** seção de categorias no meio, Mais vendidos /
   Ofertas como carrossel, cards com hover.
2. Clicar num departamento no topo filtra o catálogo; subcategoria aparece
   dentro do catálogo; busca filtra sem recarregar.
3. Abrir um produto: URL `/produto/<slug>` igual à anterior, modal com preço e
   “Comprar agora” abrindo o checkout externo.
4. `/admin`: sidebar preta com item ativo laranja, todas as 14 seções presentes,
   gráficos em laranja, bloco GA4 com o Brasil separado.
5. Console do navegador sem erros; nenhuma imagem quebrada.

> **Atenção:** nesta sessão o teste local (servidor/build) **não foi executado**
> porque um aviso de segurança do ambiente bloqueou a execução de comandos
> dentro do conteúdo clonado. As edições foram feitas só por leitura/escrita de
> arquivos e conferidas por releitura dos trechos alterados. **Rodar o checklist
> acima antes de publicar é obrigatório.**

## O que falta para publicar
1. Revisar esta branch (`git diff`) e aprovar.
2. `git push origin repaginacao-preto-laranja` (não feito aqui de propósito),
   abrir o Pull Request e fazer merge na `main` — o deploy na Vercel é
   automático a partir da `main`.
3. Fazer os 4 ajustes manuais no painel do GA4 listados acima (filtro de robô,
   tráfego interno, acesso da conta de serviço, Data API).
4. Depois do deploy, conferir no ar: home, um produto, checkout externo e o
   painel; e no GA4 em tempo real, abrir a loja pelo celular no Brasil e
   confirmar que a visita aparece como Brasil.
