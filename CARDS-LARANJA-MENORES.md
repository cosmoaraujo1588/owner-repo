# Cards laranja menores — reformulação dos cards de produto

Branch local: `cards-laranja-menores`, a partir de `restore-site` @ cb23bc5
(PR #13, produção com fotos menores no celular). Sem push, merge ou deploy.

## Pedido do dono (Araujo, 2026-12-06 23:26)

Enviou 2 imagens: (1) print da seção "Ofertas relâmpago" — cards com o campo
da foto em diagonal preto/laranja, borda laranja, nome, preço, selo Frete
grátis e botão "Adicionar ao Carrinho"; (2) o banner de abertura já aprovado
(manter como está, não trocar).

1. As fotos ainda estão grandes: não basta encolher só a imagem dentro do
   quadrado — o QUADRADO ao redor da foto também tem que diminuir, para
   compensar.
2. Diminuir um pouco a imagem em TODAS do site, largura e comprimento, de
   forma ajustável.
3. Navegar pelo modelo web e ajustar.
4. Aplicar em toda a estrutura do site o tom já criado (fundo diagonal
   preto/laranja da Ofertas relâmpago) nos campos onde fica o produto, usando
   as informações que já estão na loja (nome, preço, frete grátis, botão),
   adequadas dentro desse formato.

## Auditoria — onde a foto do produto aparece

A home no ar é a cópia `public/` (carrega só `store.css` + `theme-kairos.css`).
O tema é carregado por último nas duas cópias, então vence os CSS antigos.

| Lugar | Seletor | Onde é renderizado |
|---|---|---|
| Cards da home / carrosséis / catálogo (vitrine nova) | `.pc-media` (+ `img`, `.pc-badge`, `.pc-video`) | `public/app.js` `productCard()` |
| Cards da cópia raiz | `.product-image-wrap` (+ `img`, `.badges`) | `app.js` `productCard()` |
| Destaque lateral do hero | `.stage-photo` | `public/app.js` (slide do hero) |
| Modal de produto | `.modal-media > img`, `.gallery-thumb` | `public/app.js` / `app.js` (modal) |
| Página de produto (palco + miniaturas) | `.gstage`, `.gthumb` | `public/store.css` + app (rota `/produto/:slug`) |
| Relacionados | `.related-card img` | modal / página de produto |
| Categorias | `.ct-photo` | trilho de categorias |

Antes: o quadrado da foto ocupava 100% da largura do card (`aspect-ratio: 1/1`,
fundo branco) e a foto ocupava quase todo o quadrado (margem de só 10px).
Por isso, encolher só a imagem não resolvia: o quadrado branco gigante
continuava dominando o card.

## O que mudou

Só CSS, no tema central — nenhum `app.js` foi alterado, nenhuma foto
original trocada, nenhum nome, preço, link ou checkout tocado. A seção nova
`CARDS-LARANJA-MENORES` foi acrescentada no fim do tema (última na cascata,
então vence as regras anteriores do próprio tema e do `store.css`).

### `theme-kairos.css` e `public/theme-kairos.css` (idênticos)

- **Quadrado da foto menor** — `.pc-media` e `.product-card .product-image-wrap`:
  `width: 84%`, `margin: 12px auto 0` (centrado no card), `aspect-ratio: 1/1`,
  `border-radius: 12px`. O quadrado encolheu em largura E comprimento, e a
  foto dentro dele também: `img` com `inset: 18px` (antes 10px), ou seja, a
  foto passa a ocupar ~64% da área do quadrado, centrada, `object-fit: contain`,
  sem distorção. Números: num card de ~260px, o quadrado era ~260px e a foto
  ~240px; agora o quadrado tem ~218px e a foto ~182px.
- **Fundo diagonal preto/laranja** — o quadrado passa a ter
  `linear-gradient(135deg, #0b0b0c 0%, #0b0b0c 55%, #ff6a00 55%, #ff7a1a 100%)`
  com `border: 2px solid var(--kairos-orange)`, igual ao da Ofertas relâmpago.
  O `background` da `img` virou transparente para a diagonal aparecer como
  moldura ao redor da foto (a foto em si continua a original, sem recorte).
  O selo (`.pc-badge`) e o selo de vídeo (`.pc-video`) continuam dentro do
  quadrado menor (são filhos do `.pc-media`); o botão de favorito
  (`.pc-fav`) fica fora dele e não foi mexido.
- **Hero destaque** — `.stage-photo`: `max-width: 300px`, `max-height: 220px`,
  mesma diagonal e borda laranja.
- **Modal** — `.modal-media > img`: `max-height: 380px` (antes 420px),
  `padding: 14px`, mesma diagonal e borda.
- **Página de produto** — `.gstage` (palco principal): `width: 88%`,
  centrado, diagonal e borda laranja, `img` com `inset: 24px`;
  `.gthumb` e `.gallery-thumb`: fundo diagonal.
- **Relacionados** — `.related-card img`: `width: 88%`, `max-height: 140px`,
  diagonal com borda laranja e cantos arredondados.
- **Categorias** — `.ct-photo`: fundo diagonal (o círculo continua redondo).
- **Celular (`@media max-width: 760px`)** — quadrado com `width: 88%` e
  `margin-top: 8px`, foto com `inset: 14px`; `.stage-photo` com teto
  150×130px; modal com `max-height: 240px`; `.gstage` com `width: 92%` e
  foto com `inset: 18px`; relacionados com `max-height: 110px`.
- **Corpo do card sem mudança** — nome, preço, selo Frete grátis e botões
  (Comprar agora / Adicionar à sacolinha) continuam exatamente como estavam;
  só o campo da foto mudou. O banner de abertura não foi tocado.

### Arquivos NÃO alterados

`app.js`, `public/app.js`, `index.html`, `public/index.html`,
`api/product-page.js`, `api/institutional-page.js` — a mudança é só de
apresentação (CSS), por isso não houve risco de quebrar dados, links ou
checkout.

## Testes feitos

- `node --check app.js` e `node --check public/app.js`: OK.
- `public/` servido localmente (porta 8321): `/` 200, `/theme-kairos.css` 200,
  `/app.js` 200, `/admin.html` 200, `/store.css` 200,
  `/assets/kairos-hero-abertura.webp` 200. O tema servido contém a seção
  `CARDS-LARANJA-MENORES`.

## O que ainda falta testar (precisa do navegador)

- **Desktop (~1366px e ~1920px):** home, catálogo e página de produto —
  quadrado menor e centrado, diagonal visível ao redor da foto, selo e
  favorito no lugar, nome/preço/botão intactos, sem rolagem lateral.
- **Mobile (~390px):** cards, hero, modal e página de produto — quadrado
  menor, foto contida, sem estourar a tela.
- **Formatos diferentes:** abrir 3–4 produtos com foto vertical e horizontal
  (camisa, bolsa térmica, babá eletrônica, pincel) e confirmar que nada
  distorce — `object-fit: contain` deve deixar sobra da diagonal ao redor,
  nunca corte.
- **Publicação (fora do escopo):** subir a branch, abrir PR para
  `restore-site`, testar o preview da Vercel e promover para produção — a
  promoção pode pedir de novo o código do autenticador de Araujo.
