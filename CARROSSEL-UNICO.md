# Carrossel único — um só carrossel em largura total, sem duplicata (2026-12-07)

Branch `carrossel-unico`, a partir de `restore-site` @ b88f581 (merge do PR #16).
Nada publicado: sem push, merge ou deploy; `main` não tocada.

## O que estava errado (visto no site ao vivo, 2026-12-07)

1. **Topo quebrado em dois, lado a lado.** À esquerda, um banner vermelho
   grande e ESTÁTICO de Natal (só o texto "🎄 Natal Kairós Shopping —
   Frete Grátis para todo o Brasil 🎄", sem link, sem vídeo) ocupando ~2/3
   da largura; à direita, um carrossel pequeno ("Campanhas", ~1/3) com 5
   slides. O dono queria UM SÓ carrossel, em largura total, com o Natal e
   o vídeo de Natal DENTRO do giro.
   - **Causa:** a faixa de Natal do tema (`section.mk-top::before`, em
     `theme-kairos.css`) vira um item do grid de 2 colunas de `.mk-top`
     (pseudo-elemento em container grid é item do grid). Ela caía na
     primeira coluna e empurrava o `.mk-hero` (carrossel) para a coluna
     estreita de 300px; o `aside` "Destaques da loja" ia para a linha de
     baixo. O defeito só apareceu com o tema de Natal (PR #16).
2. **Slides duplicados.** Os slides 1 e 2 do carrossel eram a mesma imagem:
   a capa nova local (`./assets/capa-kairos-2026.webp`, slide 1) e o item
   "Kairós Shopping" do painel (ordem 1, mesma imagem hospedada no
   Supabase, URL diferente). A dedução antiga só comparava `id` e URL com
   `kairos-hero-abertura` — não pegava a duplicata.
3. **Nenhum slide de Natal nem de vídeo.** No painel não há banner de
   Natal nem de vídeo (conferido em `/api/catalog` em 2026-12-07: 4 ativos
   — capa nova, Ofertas, Tecnologia, Moda e Casa — e o item antigo
   "Kairos Shopping" já inativo). O vídeo de Natal existe como arquivo
   (`~/workspace/instagram/banners/media-generation-video-natal-kairos-ultra-*.mp4`,
   1280x720, 10s, com áudio) e ainda precisa ser subido no painel.
4. **Seção "Produtos com vídeo" duplicando produtos.** Ela listava os
   produtos com `videoUrl` (YouTube) — pincel, joelheira, bolsa térmica,
   mini aspirador, etc. — que já aparecem em "Mais vendidos", "Ofertas
   relâmpago" e no catálogo. Joalheira aparecia 3 vezes na home, babá 4,
   pincel 4.

## O que mudou

### 1. Um só carrossel em largura total (`theme-kairos.css`, raiz e `public/`, idênticos)
- Nova seção `CARROSSEL UNICO` no fim do tema:
  - `.mk-top { grid-template-columns: minmax(0, 1fr); }` — topo em coluna
    única, o carrossel ocupa toda a largura, com setas, indicadores e giro
    automático no intervalo do painel (5s, como já estava).
  - `.mk-side { display: grid; grid-template-columns: 1fr 1fr; }` — o
    bloco "Destaques da loja" (babá e joelheira) fica ABAIXO do carrossel,
    em linha de 2 cartões, junto com os produtos — não ao lado dele.
  - No celular (≤760px) os destaques empilham em 1 coluna, sem apertar
    os cartões e sem rolagem lateral.
- A faixa de Natal continua, mas só como texto pequeno: o `::before` de
  `section.mk-top` / `section.hero` ganhou `grid-column: 1 / -1` (ocupa a
  largura toda como faixa fina, acima do carrossel) — nunca mais como
  banner grande separado. Serpentina, guirlanda, neve e selo de Natal
  continuam como estavam.

### 2. Sem slides duplicados (`app.js` e `public/app.js`)
- `normalizeBanners()` agora corta a duplicata por TRÊS chaves: `id`,
  título normalizado (`normalizeTerm`: sem acento, minúsculas) e nome do
  arquivo da imagem (nova função pura `bannerImageKey()` — a mesma imagem
  pode chegar por URLs diferentes: local x Supabase).
- Slide de vídeo nunca é tratado como duplicata de slide de imagem (o
  vídeo tem pôster próprio; o que importa nele é o vídeo). O item antigo
  "Kairos Shopping" do painel continua fora: ele está inativo (o filtro
  `active !== false` já o excluía) e o título igual ao da capa também o
  cortaria se fosse reativado.
- O slide de Natal (imagem ou vídeo) entra no giro quando existir um
  banner de Natal ativo no painel; sem ele, o carrossel segue sem slide de
  Natal. O carrossel já sabia exibir vídeo (`bannerVideoMarkup`, com
  `autoplay muted loop playsinline`) e o painel já salva vídeo em
  `videoUrl`/`mobileVideoUrl` (`admin-carousel.js`) — nenhum campo novo.

### 3. Seção "Produtos com vídeo" removida (`index.html` e `public/index.html`, `app.js` e `public/app.js`)
- Removida a `<section id="videos">` das duas cópias da home e o link
  "Produtos com video" do menu da cópia raiz.
- Removidos do `renderProducts()` a lista `videos`, o `renderGrid` da
  seção e a referência `videoGrid` em `els` nas duas cópias.
- O vídeo de cada produto CONTINUA no modal e no card ("Assistir video
  do produto" / selo "Vídeo") — só a seção repetida saiu. A joelheira e
  a babá ficam organizadas junto com os produtos nas seções principais.

## Testes (todos feitos localmente, 2026-12-07)
- `node --check` em `app.js` e `public/app.js`: OK. Chaves do CSS
  balanceadas (365/365) nas duas cópias do tema; tema raiz e `public/`
  idênticos (`diff` vazio).
- `normalizeBanners()` real (extraída de `public/app.js`, mesma lógica
  na raiz) testada com os banners REAIS do painel (`/api/catalog`):
  1. Painel como está hoje → **4 slides** (capa, Ofertas, Tecnologia,
     Moda e Casa), duplicata cortada.
  2. Painel + banner de Natal com vídeo (pôster = capa, pior caso) →
     Natal entra no giro como slide de vídeo.
  3. Painel + banner de Natal com vídeo sem imagem (formato real do
     painel) → Natal entra no giro.
  4. Painel + banner de Natal só com imagem → Natal entra no giro.
  5. Sem banners no painel → só a capa.
  6. Duplicata com mesmo título e mesma imagem → cortada (4 slides).
- Servidor local na pasta `public/`: home 200, nenhum `id="videos"`,
  um só `id="heroCarousel"`, `heroSide` presente, tema com a seção
  `CARROSSEL UNICO` e `grid-column: 1 / -1`, `app.js` com
  `bannerImageKey` e sem `videoGrid`.

## O que falta (precisa do navegador — não feito aqui)
1. Subir a branch `carrossel-unico`, abrir PR para `restore-site`, fazer
   merge e promover para produção (a promoção pode pedir o código do
   autenticador do Araujo).
2. No painel, subir o vídeo de Natal
   (`media-generation-video-natal-kairos-ultra-0-32d4c2f7-c662-458a-8da4-da3dd26f50a2.mp4`,
   1280x720, 10s) como banner de vídeo (agora que a correção do estouro
   de pilha já está no ar) e conferir: UM carrossel em largura total, com
   a capa, Ofertas, Tecnologia, Moda e Casa e o vídeo de Natal girando a
   cada 5s, com setas e bolinhas; faixa fina de Natal no topo; "Destaques
   da loja" abaixo do carrossel; sem a seção "Produtos com vídeo"; celular
   ~390px sem rolagem lateral.
3. Opcional: excluir no painel o item antigo inativo "Kairos Shopping"
   (ordem 2) — o código já o ignora, mas ele continua listado lá.
