# Tema de Natal — Kairós Shopping

Data: 2026-12-07. Branch: `fotos-com-sombra`. Só CSS/JS, sem tocar em
fotos, capa, logo, carrossel ou conversão do painel.

## Como liga e desliga

- O tema liga **sozinho em dezembro** (mês 12) e **desliga sozinho em
  janeiro**, sem nenhuma ação no painel. Função `applyChristmasTheme()`
  em `app.js` e `public/app.js`, chamada no início de `init()`.
- Prévia fora de dezembro: abrir a home com `?natal=1` (força ligar) e
  `?natal=0` (força desligar).
- Desligar manualmente depois do Natal: em `app.js` e `public/app.js`,
  trocar `new Date().getMonth() === 11` por `false` — ou simplesmente
  esperar janeiro, que desliga sozinho.

## O que aparece (só em dezembro)

- **Neve caindo suave** no topo da home: 14 flocos no web, 8 no celular,
  criados por JS (`div.kairos-snow`, `pointer-events: none`, não bloqueia
  clique nenhum). Sem neve para quem pede menos movimento no sistema
  (`prefers-reduced-motion`): o JS nem cria os flocos e o CSS esconde a
  neve.
- **Serpentina dourada/laranja** fina no topo do cabeçalho
  (`.site-header::before`, 6px no web, 5px no celular).
- **Guirlanda de bolinhas de Natal** na base do cabeçalho
  (`.site-header::after`: bolinhas vermelhas, douradas e verdes em fileira,
  12px no web, 9px no celular).
- **Faixa de Natal no hero**: "🎄 Natal Kairós Shopping — Frete Grátis
  para todo o Brasil 🎄", em vermelho escuro, acima do banner
  (vale para as duas cópias da home: `section.mk-top` e `section.hero`).
- **Selo "🎄 Natal"** nos cards dos produtos natalinos — hoje são 2:
  Rede Pisca Pisca Natal 96 LEDs (R$ 93,90) e Projetor de Natal
  Astronauta (R$ 129,90). A detecção é por título/categoria/subcategoria
  contendo "natal" (`isChristmasProduct()`), então qualquer produto
  natalino futuro ganha o selo sozinho.

## O que NÃO mudou

Cores base, textos, preços, links, checkout, fotos, capa, logo,
carrossel e conversão do painel. O tema é só decoração por cima.

## Mobile (Android e iOS)

- Tudo menor e contido: faixa do hero com fonte menor (0,75rem até 760px,
  0,7rem até 380px), serpentina e guirlanda mais finas, menos flocos de neve.
- Sem rolagem lateral: faixa com `width: 100%` e `box-sizing: border-box`,
  guirlanda e serpentina dentro do cabeçalho, neve com `overflow: hidden`
  e `pointer-events: none` — nada cobre o botão de compra, o menu nem a
  barra inferior.

## Testes feitos

- `node --check` em `app.js` e `public/app.js`: OK.
- Chaves do CSS balanceadas (288 `{` / 288 `}`); seção NATAL presente
  e idêntica nos dois `theme-kairos.css` (`diff` vazio).
- Lógica testada em Node com `normalizeTerm` real: os 2 produtos de Natal
  ganham o selo, camisa e babá não ganham; dezembro (mês 11) liga,
  janeiro desliga.
- Servidor local em `public/`: home 200, `theme-kairos.css` com a seção
  NATAL, `app.js` com `applyChristmasTheme`, home com `?natal=1` 200.

## Teste visual (precisa do navegador/preview)

Abrir o preview com `?natal=1` e conferir, no web e no celular (~390px):
neve caindo, serpentina e bolinhas no cabeçalho, faixa de Natal no hero,
selo "🎄 Natal" nos 2 produtos natalinos, e nenhuma rolagem lateral nem
botão coberto.
