# Reformulação do layout das fotos dos produtos — versão web

Branch local: `fotos-layout-web`, a partir de `restore-site` (merge e2d8f95, PR #11).
Data: 2026-12-06. Pedido de Araujo: na versão web algumas fotos dos produtos
estavam bem grandes, fora de enquadramento; deixar tudo visível, enquadrado,
sem estourar o card nem a tela e sem rolagem lateral.

Nenhuma foto original foi trocada. Nomes, preços, links e checkout externo
não mudaram. Nenhum push, merge ou deploy foi feito.

## Auditoria — onde as fotos estouravam

A home que está no ar é a cópia `public/` (`public/index.html` carrega só
`store.css` + `theme-kairos.css`; `styles.css` não é carregado lá). O
`theme-kairos.css` é carregado por último nas duas cópias, então ele manda
no visual — e era ele que tinha as regras fracas:

1. **Cards do catálogo, cópia raiz (`.product-image-wrap`)** — o tema impunha
   `width: 100%; height: 100%` na foto sem travar a altura do quadro. Como a
   altura do quadro era automática, a foto aparecia no tamanho natural da
   imagem original (algumas com mais de 1000px de altura), bem grande e fora
   de enquadramento.
2. **Destaques laterais do hero (`.side-tile img`)** — a mesma regra de
   `width/height: 100%` esticava a caixa da foto para a altura do tile
   (~150px) numa coluna de 96px: foto alta e espremida, fora de proporção.
3. **Hero destaque (`.stage-photo`)** — sem teto de tamanho: a foto do produto
   em destaque ocupava a coluna inteira do hero (~430px de largura) e crescia
   junto com a altura do hero.
4. **Modal de produto (`.modal-media > img`)** — o tema só dizia
   `object-fit: contain`; o teto de 480px vinha só do `store.css` (que a cópia
   raiz nem carrega). Sem teto próprio, a foto do detalhe podia dominar a tela.
5. **Relacionados do modal e miniaturas** — sem teto explícito no tema.
6. **Cards da vitrine nova (`.pc-media`)** — esses já estavam certos no
   `store.css` (quadrado 1:1, foto absoluta com margem); o tema só precisava
   não quebrar isso.

## O que mudou, arquivo por arquivo

### `theme-kairos.css` e `public/theme-kairos.css` (idênticos, +32/−8)
Seção “Fotos dos produtos” reescrita:

- `.pc-media` — quadrado 1:1 travado (`position: relative`, `aspect-ratio:
  1/1`, `overflow: hidden`); foto absoluta com 10px de margem,
  `object-fit: contain`, fundo branco.
- `.product-card .product-image-wrap` — mesmo quadrado 1:1 da vitrine nova
  (é o que corrige o item 1 da auditoria na cópia raiz).
- `.side-tile img` — volta a 96×96, `contain` (corrige o item 2).
- `.stage-photo` — teto de 380px de largura e 280px de altura no desktop,
  centralizada (corrige o item 3).
- `.modal-media > img` — 1:1 com `max-height: 420px` (corrige o item 4).
- `.gallery-thumb` — 60×60; `.related-card img` — 1:1 com
  `max-height: 160px`; `.ct-photo img` — contida no círculo de 80px.
- Desktop (≥1024px): cards dos carrosséis (Mais vendidos / Ofertas / Vídeos)
  com 260px de largura, para a foto não dominar a seção; hero com
  `min-height: 280px`.

### `api/product-page.js` (+2/−2) e `api/institutional-page.js` (+1/−1)
Limpeza de sobra do banner antigo: o fallback de `og:image` ainda apontava
para `banner-kairos-claro-1.png` (só metadado, não aparece na página). Agora
aponta para a imagem de abertura `kairos-hero-abertura.webp`. Não há mais
nenhuma referência a `banner-kairos-claro` no código da vitrine.

### Não alterados
`app.js` e `public/app.js` — nenhuma foto, nome, preço, link ou checkout foi
tocado; os `<img>` já carregam `width="600" height="600"` (reserva o espaço e
evita pulo de layout). `index.html` e `public/index.html` — sem mudanças.

## Testes feitos (local)
- `node --check` em `app.js`, `public/app.js` e `api/product-page.js`: OK.
- `public/` servido localmente: `/` 200, `/theme-kairos.css` 200, `/app.js`
  200, `/admin.html` 200, `/store.css` 200,
  `/assets/kairos-hero-abertura.webp` 200.

## O que ainda falta testar no navegador (antes de publicar)
- **Desktop (web, ~1366px e ~1920px):** abrir a home e uma página de produto
  (`/produto/...`) e conferir: foto do hero destaque contida; cards do
  catálogo todos quadrados e alinhados; destaques laterais com foto 96×96;
  modal com a foto sem passar de 420px de altura; nenhuma rolagem lateral.
- **Mobile (~390px):** conferir que os cards continuam 1:1, o hero não
  corta a foto e o modal não estoura a tela (as regras de mobile do
  `store.css` não foram tocadas, mas precisam de confirmação visual).
- **Produtos com foto vertical vs. horizontal:** abrir 3 ou 4 produtos de
  formatos diferentes (ex.: camisa, bolsa térmica, babá eletrônica) e
  confirmar que nenhuma foto distorce — `object-fit: contain` com fundo
  branco deve deixar sobra branca, nunca corte.
- Publicar só depois dessa conferência: subir a branch, abrir PR para
  `restore-site`, testar o preview da Vercel e promover para produção (a
  promoção pode pedir de novo o código do autenticador de Araujo).
