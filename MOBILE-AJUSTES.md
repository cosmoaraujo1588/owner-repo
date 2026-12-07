# Ajuste mobile completo — Kairós Shopping

Data: 2026-12-07. Branch: `mobile-ajustes` (a partir de `restore-site` @ `db41250`,
merge do PR #15). Pedido do dono: a maioria das vendas vem do celular — todas
as implementações ajustadas para o mobile, sem fuga lateral, sem página muito
longa, produtos em miniatura ocupando menos espaço, no estilo do site da
Amazon no celular.

**Nada foi alterado no site, no código JS, nas imagens ou no Supabase.** Só CSS,
no tema carregado por último (que vence o `store.css`).

## Auditoria (o que estava errado no celular)

| # | Problema | Onde |
|---|---|---|
| 1 | Carrosséis (Mais vendidos / Ofertas / Vídeos) com UM produto por vez: os cards usavam `flex: 0 0 min(280px, 78vw)` — a página ficava longuíssima para ver poucos produtos | `theme-kairos.css` (regra base) + `store.css` |
| 2 | `.scroller` com margem negativa no `store.css` (`margin-inline: calc(-1 * var(--gut))`) — empurrava a página para o lado | `public/store.css` |
| 3 | Título do card sem limite de linhas: cards altos, desiguais, página longa | `store.css` (só tamanho de fonte, sem clamp) |
| 4 | Hero/banner e seções com espaçamento de desktop no celular | `store.css` + tema |
| 5 | Modal e página de produto sem trava de largura no tema | tema |

O que já estava certo e foi mantido: `overflow-x: clip` em `html/body`, grade do
catálogo em 2 colunas no celular, benefícios em 2 colunas, menu em gaveta,
botão de compra fixo embaixo no modal e na página de produto, navegação
inferior fixa com `padding-bottom` no rodapé.

## O que mudou (só `theme-kairos.css` e `public/theme-kairos.css`, idênticos)

Nova seção `MOBILE-AJUSTES` no fim do arquivo, em `@media (max-width: 760px)`
e um ajuste fino em `@media (max-width: 380px)`:

- **Trava de fuga lateral:** `main`, cabeçalho, rodapé, blocos, catálogo,
  modal e página de produto com `max-width: 100vw` e `overflow-x: clip`.
  Carrosséis, trilhos de categorias e miniaturas continuam rolando **só dentro
  deles mesmos**. Sugestões da busca limitadas à largura da tela.
- **Grade compacta estilo Amazon:** 2 colunas, `gap: 8px`, card com raio
  menor, quadrado da foto 88%, nome com **no máximo 2 linhas** (cards
  alinhados), preço 1,05 rem, selo e botão compactos.
- **Carrosséis:** cards com `flex: 0 0 44%` — **2 produtos visíveis por vez**,
  sem margem negativa, com `scroll-snap`.
- **Hero/banner:** altura 180 px no celular (160 px em telas ≤380 px), banner
  sem estourar a largura, foto do destaque 140×120 px, botões compactos.
- **Página mais curta:** blocos com menos margem e padding, títulos de seção
  1,05 rem, passos/avaliações mais compactos, rodapé enxuto.
- **Modal:** foto com teto de 240 px, título e preço menores, relacionados em
  3 colunas compactas, botão de compra fixo embaixo (já existia, mantido).
- **Página de produto:** barra de compra fixa com botão de 48 px, preço e
  caixa de detalhes compactos.
- **Telas ≤380 px:** carrossel 46%, grade com `gap: 6px`, fontes um pouco
  menores, hero 160 px.

Não mudaram: cores, textos, preços, links, checkout, banner, fotos,
`app.js`, `media-pipeline.js` nem as imagens.

## Testes feitos

- Chaves do CSS balanceadas: 314 `{` / 314 `}`.
- Servidor local na pasta `public/`: home 200, `theme-kairos.css` 200,
  `app.js` 200; o tema servido contém a seção `MOBILE-AJUSTES` e a regra
  `flex: 0 0 44%`.
- Nenhum JS foi alterado (não houve `node --check` a rodar).
- **Não feito aqui:** teste visual no navegador/preview em ~390 px — precisa
  ser feito no preview da Vercel antes de promover, como nas outras PRs.

## Como testar no celular (ou no preview em ~390 px)

1. **Rolagem lateral:** arrastar a página para o lado em qualquer ponto — nada
   pode se mover; só os carrosséis e os trilhos de categorias rolam por dentro.
2. **Grade "Todos os produtos":** 2 colunas, nomes com no máximo 2 linhas,
   cards alinhados, preço e botão visíveis sem rolar muito.
3. **Carrosséis (Mais vendidos / Ofertas):** 2 produtos visíveis por vez,
   deslizando de 2 em 2.
4. **Hero/banner:** banner inteiro na tela, sem corte nas laterais, altura
   menor que antes.
5. **Modal de produto:** foto contida, botão "Comprar agora" fixo embaixo,
   relacionados pequenos.
6. **Página de produto:** foto contida, preço e barra de compra fixa embaixo,
   sem rolagem lateral.
7. **Cabeçalho e rodapé:** busca em largura total na segunda linha, menu em
   gaveta, faixa de Frete Grátis rolando sem empilhar, rodapé em 1 coluna.

## Arquivos

- `theme-kairos.css` e `public/theme-kairos.css` — seção `MOBILE-AJUSTES`
  (122 linhas novas, arquivos idênticos, verificados com `diff`).
- Este relatório: `MOBILE-AJUSTES.md`.
