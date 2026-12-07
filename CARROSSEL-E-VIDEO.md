# Carrossel da home + envio de vídeo no painel

Data: 2026-12-07. Branch: `fotos-com-sombra`. Nada publicado (sem push/merge/deploy).

## 1. O que estava errado

**Carrossel parado:** `normalizeBanners()` em `app.js`/`public/app.js` tinha sido
alterado no PR #11 para retornar só `[HERO_OPENING_BANNER]` (banner único, a
pedido do dono na época). Com isso, `renderBanners()` só renderizava a abertura
antiga (`kairos-hero-abertura.webp`), sem setas nem outros slides — mesmo com 4
banners ativos no painel e intervalo de 5 s salvo em `settings.carousel`. O
código de giro já existia, mas só recebia 1 banner.

**Vídeo de Natal não subia:** `inspectVideo()` em `media-pipeline.js` fazia
`String.fromCharCode.apply(null, Array.from(...262144 bytes...))`. O `apply`
com 262 mil argumentos estoura a pilha do navegador ("Maximum call stack size
exceeded") e o painel abortava o envio com "O item não foi alterado".

## 2. O que mudou

### Banner principal novo (adendo do dono)
- `HERO_OPENING_BANNER` e `DEFAULT_HERO_BANNERS` em `app.js` e `public/app.js`
  agora apontam para `./assets/capa-kairos-2026.webp` (a capa nova 1200x630,
  com "Kairós Shopping" e selo de Frete Grátis), id `kairos-capa-2026`.
- A abertura antiga (`kairos-hero-abertura.webp`) **não foi apagada do repo**,
  só deixou de ser usada como banner principal: `normalizeBanners()` exclui
  qualquer banner do painel com esse id ou com essa imagem, para não duplicar.
- A imagem estática do hero em `index.html` (raiz) também passou para a capa
  nova. Os fallbacks de `bannerUrl`/`bannerMobileUrl` e do pôster de vídeo
  passaram para a capa nova. O fallback de `og:image` de produto em
  `applyProductSeo()` não foi tocado (assunto do trabalho de compartilhamento).

### Carrossel (`app.js` e `public/app.js`)
- `normalizeBanners()`: capa nova primeiro + banners ativos do Supabase
  (`settings.banners`, na ordem do painel), no máximo 5 no total. Sem banner
  do painel, continua só a capa, sem setas.
- `carouselConfig()`: lê `settings.carousel` do painel — intervalo em segundos
  (padrão 5, limitado a 3–30), `autoplay`, `arrows`, `dots`, `enabled`.
- `renderBanners()`: renderiza os slides (imagem com `<picture>` desktop/mobile
  ou `<video autoplay muted loop playsinline>`), setas anterior/próximo e
  indicadores (dots) quando há mais de 1 slide e o painel permite.
- `setBannerSlide()` / `startBannerTimer()`: troca de slide, pausa o vídeo do
  slide que sai e dá play no vídeo do slide ativo; o giro automático usa o
  intervalo do painel e **pausa ao passar o mouse** por cima do carrossel,
  voltando quando o mouse sai. Clicar numa seta ou num dot reinicia o timer.
- A cópia da raiz (`app.js`, slides `.hero-slide`) e a pública
  (`public/app.js`, slides `.banner-slide`) receberam a mesma lógica, cada uma
  na sua estrutura.
- CSS em `theme-kairos.css` e `public/theme-kairos.css`: `.banner-nav` (setas
  redondas pretas, laranja no hover) e `.banner-dots` (bolinhas, a ativa fica
  laranja e mais larga). Não mudou cores, fotos, preços, links ou checkout.

### Vídeo no painel (`media-pipeline.js` e `public/media-pipeline.js`)
- Nova função pura `bytesToText(bytes)`: converte bytes para texto em pedaços
  de 8192, sem `apply` gigante. `inspectVideo()` agora usa `bytesToText` para
  a cabeça (262144 bytes) e a cauda do arquivo na detecção de codec
  (HEVC/AV1). Exposta em `KairosMedia.bytesToText`. Nada mais da conversão de
  fundo do painel foi alterado.

## 3. Testes
- `node --check` em `app.js`, `public/app.js`, `media-pipeline.js`,
  `public/media-pipeline.js`: OK.
- `node tests/fundo-produto.test.cjs`: **9/9 passaram** (teste 9 novo:
  `bytesToText` com 300 mil bytes, sem estouro de pilha).
- Simulação de `normalizeBanners()` + `carouselConfig()` extraídas dos dois
  `app.js`: com 4 banners ativos no painel + 1 inativo + o item antigo, o
  resultado é `[capa-2026, Ofertas, Tecnologia, Moda, Natal]` (máx. 5, antigo
  e inativo fora); sem banners do painel, só a capa; intervalo 5 do painel,
  padrão 5, teto 30.
- Servidor local na pasta `public/`: home 200, `app.js` com
  `carouselConfig`/`setBannerSlide`/capa nova, `theme-kairos.css` com
  `.banner-nav`, capa 200, `media-pipeline.js` com `bytesToText`.

## 4. Como testar (precisa do navegador)
1. No painel `/admin`, seção Banners: remover o item antigo nº 1
   ("Kairos Shopping", abertura antiga) — o código já o ignora, mas ele deve
   sair da lista do painel.
2. Subir o vídeo de Natal (deve subir agora, sem o erro de pilha) e conferir
   que os banners Ofertas, Tecnologia, Moda e Casa estão ativos, na ordem.
3. Na home: o primeiro slide é a capa nova; o carrossel gira sozinho a cada
   5 segundos (ou o intervalo salvo no painel), com setas e bolinhas; passar
   o mouse pausa; o slide de Natal toca o vídeo.
4. Se não houver banner do painel, a home mostra só a capa, sem setas.

## 5. Observação
O trabalho de compartilhamento/og:image (commit `631f82a`, da mesma branch) já
estava commitado quando este trabalho foi feito — as edições do carrossel foram
aplicadas por cima dele, sem conflito. O arquivo `kairos-hero-abertura.webp`
continua no repo, só não é mais usado como banner principal.
