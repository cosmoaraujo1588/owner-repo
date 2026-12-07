# Hero: vídeo primeiro e altura menor no desktop + nome da loja visível no cabeçalho

Branch `hero-video-primeiro`, sobre `restore-site` @ 3f07e89 (PR #17).
Pedidos do dono Araujo (2026-12-07). Nada publicado: sem push, merge ou
deploy; `main` não tocada.

## 1. Banner mais baixo no computador

**O que estava errado:** a capa tem 1200x630; numa tela de notebook o
carrossel ocupava ~650px de altura (quase metade da tela) e os produtos
só apareciam depois de rolar bastante.

**O que mudou** (`theme-kairos.css` e `public/theme-kairos.css`, idênticos,
seção HERO-VIDEO-PRIMEIRO, só para desktop `min-width: 761px`):

- Slide com **380px de altura** (antes ~650px).
- `object-fit: contain` sobre o fundo preto da loja: a imagem e o vídeo
  aparecem **inteiros** — título, selo de Frete Grátis, produtos e texto
  de baixo nunca são cortados. No celular (`max-width: 760px`) não muda
  nada (já era compacto, 180px).
- Setas e indicadores continuam sobre o banner, no mesmo lugar.

## 2. Vídeo de Natal em primeiro lugar

**O que mudou** (`app.js` e `public/app.js`):

- `normalizeBanners()`: slides de **vídeo vão primeiro** (o vídeo de
  Natal abre o carrossel; a capa passa a ser o segundo slide). Entre
  vídeos, mantém a ordem do painel. **A ordem dos banners no painel NÃO
  muda** — só a ordem de exibição no carrossel.
- `bannerVideoMarkup()`: removido o `loop` — com loop o vídeo nunca
  terminaria e o slide ficaria preso nele.
- `startBannerTimer()` (novo `stopBannerTimer()` para limpar intervalo
  e timeout juntos):
  - Slide de **imagem**: avança no intervalo do painel (padrão 5s).
  - Slide de **vídeo**: toca até o fim (a voz do CTA em português) e
    avança no evento `ended` (~10s no vídeo de Natal).
  - Se o vídeo **falhar ao carregar** (erro no vídeo ou nas fontes),
    avança no intervalo normal (5s).
  - **Teto de segurança**: se o vídeo não terminar sozinho, o carrossel
    avança assim mesmo (duração + 5s; 20s quando a duração ainda é
    desconhecida). O carrossel nunca trava num slide.
  - Passar o mouse pausa o timer (como antes); no slide de vídeo, o
    vídeo continua até o fim e avança pelo `ended`.

**Botão de som:** o vídeo do carrossel começa **mudo** — é regra do
navegador para autoplay, não dá para tocar com som sozinho. Por isso
há um botão **"Ativar som"** no canto superior direito do slide de
vídeo: o visitante toca e ouve a voz do CTA em português (vira
"Silenciar" para voltar ao mudo). O botão só aparece no slide de vídeo
e some nos slides de imagem.

## 3. Nome "Kairós Shopping" visível no cabeçalho

**O que estava errado:** a palavra "Shopping" sumia atrás do campo de
pesquisa. Duas causas:

1. O SVG da logo tinha `viewBox` de 330 de largura e o texto "Kairós
   Shopping" passa de 340 com fontes mais largas — a ponta da palavra
   era cortada na borda do próprio SVG, bem onde começa a pesquisa.
2. A grade do cabeçalho reservava no mínimo 280px para a pesquisa e
   não fixava espaço para a marca, espremendo a logo em notebooks mais
   estreitos.

**O que mudou** (a logo, as cores e o texto do nome não mudaram):

- `assets/logo-kairos.svg` e `public/assets/logo-kairos.svg`: `viewBox`
  e `width` de 330 para **370** (só a tela do SVG alargou; o desenho —
  quadrado com K, "Kairós" laranja e "Shopping" branco — é o mesmo).
- Tema: `.site-header .brand` com `flex: none` (nunca encolhe) e a
  imagem com `max-width: 250px` no desktop e `210px` no celular
  (a 36px de altura a logo tem ~208px de largura e cabe na linha do
  menu + sacolinha).
- Desktop: grade do cabeçalho `auto minmax(240px, 1fr) auto` — a
  pesquisa cede espaço para a marca em vez de espremê-la.

## Testes

- `node --check` em `app.js` e `public/app.js`: OK.
- Chaves do CSS balanceadas (377/377) nos dois temas; temas idênticos
  (`diff` vazio); logos idênticas; SVGs válidos (XML).
- Ordenação testada em Node com os banners REAIS do painel
  (`/tmp/test-hero.cjs`, 3 cenários, nas duas cópias — todos passaram):
  painel real → [Natal (vídeo), capa, Ofertas, Tecnologia, Moda e Casa];
  sem vídeo → capa primeiro, sem duplicata; dois vídeos → vídeos
  primeiro, na ordem do painel.
- Servidor local em `public/`: home 200, tema com a seção nova,
  `app.js` com `stopBannerTimer`/`onended`/botão de som, logo 200 com
  viewBox 370.

## O que falta (precisa do navegador)

Subir a branch, abrir PR para `restore-site`, fazer merge e promover
para produção (a promoção pode pedir o código do autenticador do
Araujo). Conferir ao vivo no computador: banner com ~380px de altura
(produtos aparecendo logo abaixo), vídeo de Natal como primeiro slide
tocando até o fim, capa em segundo, imagens girando a cada 5s, botão
"Ativar som" no slide de vídeo, nome completo "Kairós Shopping" ao
lado da logo sem ficar atrás da pesquisa; e no celular (~390px) o nome
completo visível e o hero como antes.
