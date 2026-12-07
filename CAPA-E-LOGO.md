# Capa de compartilhamento + logo nova — Kairós Shopping

Data: 2026-12-07. Branch: `fotos-com-sombra` (mesma branch das 30 fotos com sombra).
Nada foi publicado ainda — falta subir, abrir PR para `restore-site`, testar o preview
e promover para produção (a promoção pode pedir o código do autenticador do Araujo).

## 1. Capa de compartilhamento (WhatsApp / Facebook)

- **Problema:** ao enviar o link da loja, o WhatsApp/Facebook mostrava a capa antiga
  (`assets/capa-kairos-nova.jpeg`), porque era essa URL que estava na `og:image`.
- **Capa nova:** `assets/capa-kairos-2026.webp` (e `public/assets/capa-kairos-2026.webp`),
  1200x630, feita a partir do banner novo enviado pelo Araujo (1080x599). O recorte
  foi só vertical (599 → 567 px, 16 px em cima e embaixo), sem distorcer e sem cortar
  o nome "Kairós Shopping" nem o selo "Frete Grátis para todo o Brasil".
- **Por que o nome do arquivo mudou:** WhatsApp e Facebook guardam a capa antiga em
  cache ligada à URL antiga. Uma URL nova (`capa-kairos-2026.webp`) força os dois a
  buscar a imagem nova, em vez de reutilizar a antiga.
- **O que mudou no código:** em `index.html` e `public/index.html`, a `og:image`,
  `og:image:secure_url`, `og:image:type` (image/webp), `og:image:width` 1200,
  `og:image:height` 630, `og:image:alt` e `twitter:image` agora apontam para a capa
  nova; `twitter:card` continua `summary_large_image`. Em `api/institutional-page.js`,
  a `og:image` das páginas institucionais também passou a usar a capa nova.
  Nenhum arquivo referencia mais `capa-kairos-nova.jpeg` como capa da home
  (o arquivo antigo continua no repositório, só não é mais usado).
- **Páginas de produto:** mantêm a foto do produto como `og:image`
  (`api/product-page.js` não mudou) — só a capa geral da loja mudou.

### Como forçar a atualização depois do deploy

- **Facebook:** abrir o [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/),
  colar `https://www.kairosshopping.com.br/` e clicar em "Scrape Again" (re-raspar).
  Isso limpa o cache do Facebook e a capa nova passa a aparecer nos compartilhamentos.
- **WhatsApp:** o WhatsApp não tem botão de limpar cache. Depois que a URL nova
  estiver no ar, enviar o link numa **conversa nova** (ou pedir para alguém que nunca
  recebeu o link abrir) — conversas antigas podem continuar mostrando a miniatura
  antiga por um tempo, até o cache expirar. A URL nova acelera isso, mas não é
  instantâneo em conversas que já têm a prévia antiga.

## 2. Logo nova

- **Arquivos:** `assets/logo-kairos.svg` e `public/assets/logo-kairos.svg` — logotipo
  em SVG (nítido em qualquer tamanho): monograma **K** branco num quadrado arredondado
  com gradiente laranja (`#ff8c28` → `#ff6a00`), ao lado **"Kairós"** em laranja e
  **"Shopping"** em branco, na mesma pegada do banner.
- **Favicon:** `assets/favicon-k.svg` e `public/assets/favicon-k.svg` — só o monograma
  K, usado na aba do navegador (`rel="icon"` nas duas `index.html` e em
  `api/institutional-page.js`).
- **Onde aparece:** cabeçalho e rodapé da loja (`index.html` e `public/index.html`),
  páginas institucionais (`api/institutional-page.js`) e o `logo` do JSON-LD
  (Organization) nas duas `index.html`.
- **Atenção técnica:** o CSS antigo forçava a imagem da marca a 52x52 com
  `border-radius: 50%` (um círculo) — um lockup largo seria esmagado. Por isso
  `theme-kairos.css` e `public/theme-kairos.css` ganharam uma regra para
  `img.logo-kairos`: altura 43 px (36 px no celular), largura automática,
  sem borda e sem fundo. Nenhuma cor, texto, preço ou checkout mudou.

## Testes feitos

- `node --check api/institutional-page.js`: OK.
- SVG válido (XML) para `logo-kairos.svg` e `favicon-k.svg`.
- Servidor local na pasta `public/`: home 200, capa nova 200 (88.744 bytes),
  logo 200, favicon 200, `theme-kairos.css` 200, `app.js` 200; o HTML servido traz
  a `og:image` nova (3 ocorrências) e a logo nova (3 ocorrências).
- Capa conferida visualmente: nome e selo intactos, sem distorção.
- **Não feito aqui:** teste visual da logo no navegador/preview (o SVG depende da
  fonte Archivo/Arial do sistema) — conferir no preview da Vercel antes de promover.
