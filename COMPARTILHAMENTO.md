# Compartilhamento de produto e botões de compra

Data: 2026-12-07. Branch: `fotos-com-sombra` (sobre os commits de fotos com
sombra+ampliação, capa nova, logo nova e conversão no painel).

## O problema

Quando o cliente compartilhava um produto no Facebook ou no WhatsApp, a
prévia nem sempre mostrava o produto certo:

- `og:image:width`/`height` diziam 1200x630 (tamanho da capa da home), mas a
  foto do produto é quadrada 800x800 — o Facebook/WhatsApp cortava a imagem
  errado.
- `twitter:title`, `twitter:description` e `twitter:image` da página de
  produto ainda eram os genéricos da home (a capa antiga).
- `og:type` era `website` em vez de `product`, sem preço nem disponibilidade.
- O botão Compartilhar era discreto (texto simples no modal, ícone pequeno
  no card) e no celular não havia a folha nativa de compartilhamento.

## O que mudou

### 1. Meta da página de produto — `api/product-page.js`

Na função `injectProductMeta()` (não há cópia em `public/`):

- `og:image` continua sendo a foto do produto (a foto nova com fundo
  preto/laranja, servida do próprio site, para os 30 do lote; a original do
  Supabase para os 3 fora do lote: pincel, legging e aparador).
- `og:image:width`/`height` agora são **800x800** para as fotos novas. Para
  foto original (tamanho desconhecido aqui), as duas tags são **removidas** e
  o Facebook/WhatsApp lê o tamanho real da imagem.
- `og:image:secure_url` e `og:image:type` passam a ser os do produto
  (image/webp nas fotos novas).
- `og:image:alt` = título do produto.
- `og:type` = **`product`**, com `product:price:amount` (preço em reais),
  `product:price:currency` = BRL e `product:availability` = instock.
- `twitter:title` = título do produto, `twitter:description` = descrição do
  produto, `twitter:image` = foto do produto.
- A **home não mudou**: continua com a capa nova `capa-kairos-2026.webp`
  1200x630, `og:type` website.

### 2. Botões em destaque — `theme-kairos.css` e `public/theme-kairos.css`

Nova seção `COMPARTILHAMENTO E BOTÕES DE COMPRA`, idêntica nas duas cópias,
tudo na paleta preto/laranja, sem mudar textos, preços, links ou checkout:

- **Comprar agora**: maior e com sombra laranja mais forte no card, no modal
  (56 px de altura) e na barra de compra fixa da página de produto no celular
  (`.pp-bar`).
- **Compartilhar no modal**: fundo preto com borda laranja de 2 px.
- **Ícone de compartilhar no card**: borda laranja, fundo laranja bem claro.
- **"Compartilhar produto"** da página de produto: virou botão preto com
  borda laranja.
- **Menu de compartilhar**: botões pretos com borda laranja; o de WhatsApp
  em laranja (é o mais usado); o botão nativo ocupa a linha toda.

### 3. Compartilhamento nativo — `app.js` e `public/app.js`

Verificado: o menu já abria **WhatsApp, Facebook, X, Telegram, Pinterest e
Copiar link** com a URL do produto (`shareUrls` / `handleShareNetwork`) —
nada disso foi removido.

Novo: quando o celular tem compartilhamento nativo (`navigator.share`), o
menu mostra primeiro o botão **"Compartilhar..."**, que abre a folha do
sistema (WhatsApp, Instagram, etc.) com título, texto e link do produto. Se
o usuário cancelar, volta ao menu; sem suporte, o menu continua igual.

## Testes feitos

- `node --check` em `api/product-page.js`, `app.js` e `public/app.js`: OK.
- Harness em Node com o template real (`public/index.html`): produto com
  foto nova sai com `og:type product`, `og:image` da foto nova, 800x800,
  `product:price:amount 159.90 BRL`, `instock`, `twitter:title`/`description`/
  `image` do produto; produto fora do lote sai com a foto original e sem
  `og:image:width`/`height` (o scraper lê o tamanho real).
- `showShareMenu` e `handleShareNetwork` idênticos nas duas cópias de
  `app.js`; `theme-kairos.css` idêntico nas duas cópias.
- Servidor local na pasta `public/`: home 200, tema com a seção nova,
  `app.js` com o botão nativo, capa e logo intactos no HTML da home.

## Como testar depois de publicar

1. Abrir a página de um produto (ex.: a camisa) e compartilhar no
   **WhatsApp**: a prévia tem que mostrar a foto do produto com fundo
   preto/laranja, o nome e o preço.
2. Compartilhar o mesmo produto no **Facebook**: mesma prévia. Se aparecer a
   imagem antiga, usar o
   [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/)
   e clicar em "Scrape Again" — o Facebook guarda a prévia em cache.
3. No celular, tocar em **Compartilhar** no card ou no modal: tem que abrir
   a folha nativa do sistema; o botão **Comprar agora** tem que estar maior
   e laranja, e a barra de compra fixa embaixo da página de produto continua
   visível.
4. A home continua igual: capa nova no compartilhamento do link da loja.
