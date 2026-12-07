# Pacote para preview — branch fotos-com-sombra

Pacote único com tudo o que foi feito na loja desde o PR #15 (restore-site @ db41250),
pronto para subir ao GitHub, abrir PR para `restore-site`, testar no preview e,
só com a aprovação do dono, promover para produção.

**Branch:** `fotos-com-sombra` — HEAD `37d7156` (7 commits sobre restore-site)
**Nada publicado até aqui.** Sem push, merge ou deploy; `main` não tocada.
**Total vs restore-site:** 84 arquivos, +2467 / −90.

## 1. O que o pacote contém

### Fotos dos produtos — 30 com fundo novo (60 arquivos)
Fotos com fundo branco removido e produto colocado no fundo diagonal preto/laranja,
com sombra suave e brilho laranja ao redor (o produto preto não se funde com o fundo)
e ampliado para ocupar ~85% do quadrado. Servidas do site (`assets/produtos/` e
`public/assets/produtos/`, mesmo arquivo nas duas pastas), sem apagar a foto original
do Supabase — o mapa `KAIROS_LOCAL_PRODUCT_IMAGES` em app.js aponta para a foto nova.

Joelheiras, babá eletrônica, bolsa térmica, massageador JF24, removedor de pelos,
kit/envelope/álbum Panini, mini aspirador, conjunto torcedor, jarra térmica,
fone P9 preto, controle PS4, mini pistola de massagem, relógio SKMEI, mini projetor,
escova alisadora, calcinha, mini massageador de pescoço, gel de massagem, camisa Tam 43,
jogo de ferramentas, adesivo anti-rugas, bracelete, rede pisca-pisca, projetor astronauta,
esfoliante facial, fone P9 prata, ferro de passar AJ-120, kit skincare.

**3 produtos problemáticos seguem com a foto original (sem arquivo local):**
pincel de base 170, calça legging rosa e aparador de pelos de nariz.

### Painel — conversão automática no upload (`media-pipeline.js` + `public/`)
Foto com fundo branco enviada no painel vira fundo preto/laranja com sombra e
ampliação automaticamente, antes de ir para o Supabase — sem passo manual.
Proteções: foto já escura/colorida não é alterada; foto quase toda branca não é
aplicada; falha na conversão não quebra o upload. Banners e vídeos não são convertidos.
Testes: `node tests/fundo-produto.test.cjs` — **9/9 passaram**.

### Capa e logo (`assets/capa-kairos-2026.webp`, `logo-kairos.svg`, `favicon-k.svg` + cópias em `public/`)
- Capa nova 1200x630 (banner novo do dono) como `og:image`/`twitter:image` da home —
  nome de arquivo novo para o WhatsApp/Facebook buscar a imagem nova e não a antiga em cache.
- Logo nova em SVG (K branco em quadrado laranja + "Kairós" laranja / "Shopping" branco)
  no cabeçalho, rodapé, páginas institucionais e JSON-LD; favicon com o K.
- O banner laranja antigo (`kairos-hero-abertura.webp`) não é mais usado como banner
  principal; o arquivo continua no repo, só deixou de ser referenciado.

### Compartilhamento de produto (`api/product-page.js`, `app.js`, `public/app.js`, tema)
- Página de produto: `og:type product` com preço em BRL e disponibilidade;
  `og:image` é a foto do produto, 800x800 nas fotos novas (sem `width`/`height` nas
  fotos originais, para o Facebook/WhatsApp ler o tamanho real); `twitter:title`,
  `twitter:description` e `twitter:image` do produto (antes eram os genéricos da home).
- Botão "Comprar agora" em destaque (laranja, maior, com sombra) e botão
  "Compartilhar" em destaque (preto com borda laranja), no card, no modal e na
  página de produto; no celular, a barra de compra fixa continua com o botão em destaque.
- Menu de compartilhar com WhatsApp, Facebook, X, Telegram, Pinterest e Copiar link;
  no celular, primeiro "Compartilhar..." abre a folha nativa do sistema.

### Carrossel da home + vídeo no painel (`app.js`, `public/app.js`, tema)
- O carrossel estava travado em 1 banner (PR #11). Agora: capa nova primeiro +
  banners ativos do painel (máx. 5 no total), girando no intervalo do painel
  (5 segundos, configurável de 3 a 30), com setas e bolinhas, pausa ao passar o mouse,
  slides de vídeo tocam (`autoplay muted loop playsinline`).
- Corrigido o erro "Maximum call stack size exceeded" ao subir vídeo no painel:
  a detecção de codec agora lê o arquivo em pedaços de 8192 bytes (`bytesToText`).
- Atenção: o item antigo nº 1 do painel ("Kairos Shopping") precisa ser removido
  no painel; o código já o ignora, mas ele continua listado lá.

### Tema de Natal (`app.js`, `public/app.js`, tema)
Liga sozinho em dezembro e desliga em janeiro; `?natal=1` força ligar e `?natal=0`
força desligar (para prévia). Serpentina dourada/laranja no topo do cabeçalho,
guirlanda de bolinhas na base do cabeçalho, faixa "Natal Kairós Shopping" no hero,
selo "Natal" nos produtos natalinos, neve caindo suave. Respeita
`prefers-reduced-motion`. Web e celular.

### Mobile — seção MOBILE-AJUSTES (commit `37d7156`, do worktree `mobile-ajustes`)
Ajustes no fim de `theme-kairos.css` e `public/theme-kairos.css` (idênticos, 824 linhas,
chaves 361/361): grade compacta estilo Amazon com 2 colunas, carrosseis mostrando
2 produtos por vez, página mais curta, hero mais baixo, modal com foto contida e
botão fixo embaixo, trava final de fuga lateral. Detalhes em `MOBILE-AJUSTES.md`.

**Sobreposições resolvidas** (a seção nova vem por último no arquivo e vence):
- Altura do hero no celular: 200px (PR #13) → **180px**; ≤380px → 160px.
- Foto do hero no celular: 150×130 → **140×120**.
- Foto do modal no celular: 260px (PR #13) → **240px** — igual ao que a seção
  CARDS-LARANJA já definia, sem mudança efetiva.
- Quadrado da foto no celular continua 88% (igual à seção CARDS-LARANJA).

## 2. Arquivos alterados vs restore-site (84)

- **Imagens — 60:** 30 `.webp` em `assets/produtos/` + 30 em `public/assets/produtos/`.
- **Código — 17:** `app.js`, `public/app.js`, `index.html`, `public/index.html`,
  `theme-kairos.css`, `public/theme-kairos.css`, `media-pipeline.js`,
  `public/media-pipeline.js`, `api/product-page.js`, `api/institutional-page.js`,
  `assets/capa-kairos-2026.webp`, `public/assets/capa-kairos-2026.webp`,
  `assets/logo-kairos.svg`, `public/assets/logo-kairos.svg`,
  `assets/favicon-k.svg`, `public/assets/favicon-k.svg`,
  `tests/fundo-produto.test.cjs`.
- **Documentos — 7:** `FOTOS-FUNDO-PRETO-LARANJA.md`, `FOTOS-COM-SOMBRA.md`,
  `CAPA-E-LOGO.md`, `COMPARTILHAMENTO.md`, `CARROSSEL-E-VIDEO.md`, `NATAL.md`,
  `MOBILE-AJUSTES.md` (+ este arquivo).

## 3. Commits da branch

| Commit | Conteúdo |
| --- | --- |
| `177bc1d` | Fotos com sombra: 30 produtos com halo laranja e conversão automática no painel |
| `4ae7168` | Capa de compartilhamento nova + logo Kairós em SVG |
| `503ca5c` | Ampliação do produto: recorte ocupa ~85% do quadrado no painel e no lote |
| `631f82a` | Compartilhamento: og product com preço e foto 800x800, botões em destaque |
| `22b4604` | Carrossel da home: capa nova primeiro + banners do painel (5s, setas, dots); vídeo do painel sem estouro de pilha |
| `f8236b8` | Tema de Natal: neve, guirlanda e selo Natal em dezembro, web e celular |
| `37d7156` | Mobile ajustes: integra seção MOBILE-AJUSTES do worktree |

## 4. Verificações já feitas (local)

- `node --check` OK: `app.js`, `public/app.js`, `media-pipeline.js`,
  `public/media-pipeline.js`, `api/product-page.js`.
- `node tests/fundo-produto.test.cjs`: 9/9 passaram.
- `theme-kairos.css` e `public/theme-kairos.css` idênticos (`diff` vazio), 361 chaves
  abertas / 361 fechadas em cada um.
- Servidor local em `public/`: home 200 (feito nos trabalhos anteriores).

## 5. Checklist de testes no preview (antes de promover)

- [ ] Logo nova no cabeçalho e no rodapé (web e celular); favicon com o K.
- [ ] Capa nova no compartilhamento: enviar o link da home no WhatsApp e no
      Facebook e conferir a imagem nova (se aparecer a antiga, usar o Facebook
      Sharing Debugger "Scrape Again").
- [ ] Fotos com sombra ampliadas: babá, bolsa térmica, camisa preta, esfoliante,
      ferro de passar — produto grande, halo laranja visível, sem corte.
- [ ] Carrossel girando a cada 5s com setas e bolinhas; primeiro slide é a capa nova;
      pausa ao passar o mouse.
- [ ] Vídeo de Natal: subir `banner-natal.mp4` no painel (o erro de pilha foi corrigido)
      e conferir o slide de vídeo tocando na home.
- [ ] Tema de Natal com `?natal=1`: serpentina, guirlanda, faixa de Natal no hero,
      neve caindo; `?natal=0` desliga.
- [ ] Celular ~390px: sem rolagem lateral, grade com 2 produtos por vez no carrossel,
      botões de compra ao alcance, modal com foto contida.
- [ ] 3 produtos problemáticos ainda com foto original: pincel de base 170, legging rosa,
      aparador de pelos de nariz.
- [ ] Compartilhar a página de um produto no WhatsApp/Facebook: aparece a foto do
      produto com nome e preço.
- [ ] Painel: subir uma foto com fundo branco e conferir a conversão + ampliação;
      subir uma foto com fundo escuro e conferir que ela fica igual.

## 6. Depois de publicar (não esquecer)

- No painel, remover o item antigo nº 1 ("Kairos Shopping") dos Banners.
- No painel, subir o vídeo de Natal e conferir a ordem: capa nova, Ofertas,
  Tecnologia, Moda e Casa, vídeo de Natal.
- A promoção para produção pode pedir o código de 6 dígitos do autenticador —
  o dono digita no navegador.
