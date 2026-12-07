# Correção de regressões — Kairós Shopping (branch `correcao-regressoes`)

Data: 2026-12-06. Base: `restore-site` no commit fbfe5f7 (repaginação + imagem de abertura, já em produção). **Nada foi publicado: sem push, sem merge, sem deploy.**

## 1. Auditoria: o que o site no ar realmente serve

Baixei com curl a home, `app.js`, `admin.html`, `store.css`, `theme-kairos.css` e a imagem de abertura de https://www.kairosshopping.com.br e comparei byte a byte com a raiz e com `public/`:

| Rota no ar | Arquivo que serve | Evidência |
|---|---|---|
| `/` | `public/index.html` | 21.122 bytes, idêntico a `public/index.html` (a raiz tem 17.120) |
| `/app.js` | `public/app.js` | 82.500 bytes, idêntico |
| `/admin` | `public/admin.html` | 32.160 bytes, idêntico (a raiz é igual a esta cópia) |
| `/store.css` | `public/store.css` | 43.454 bytes, idêntico |
| `/theme-kairos.css` | `public/theme-kairos.css` | 15.620 bytes, idêntico |
| `/assets/kairos-hero-abertura.webp` | `public/assets/kairos-hero-abertura.webp` | 344.436 bytes, idêntico |
| `/produto/<slug>` | `api/product-page.js` lê `public/index.html` como modelo | ver `api/product-page.js` |

Conclusão: **a Vercel serve `public/` para tudo.** A raiz é uma cópia mais antiga e divergente. Por isso as correções foram feitas nas duas cópias, com foco em `public/`.

## 2. Causa de cada regressão

### 2.1 Banner principal não trocou na web
Causa: `normalizeBanners()` em `app.js`/`public/app.js` — se `settings.banners` (vindo do Supabase via `/api/catalog`) tivesse qualquer banner ativo, ele retornava **só** esses e ignorava por completo o `DEFAULT_HERO_BANNERS`, onde a imagem nova tinha sido colocada.
Evidência ao vivo: `GET /api/catalog` em 2026-12-06 retornou `settings.banners` com 1 banner ativo do Supabase (`kairos-shopping-1780968135988.webp`, desktop `...8135491.webp`) e `bannerUrl` apontando para um banner do Supabase (`banner-principal-desktop-1794779435097.png`). Ou seja, o código novo da imagem nunca era alcançado.
Correção: `HERO_OPENING_BANNER` (a abertura aprovada) é agora sempre o primeiro slide — se os banners do Supabase já a contêm, não duplica; senão, ela é colocada na frente deles (máx. 4 slides, os demais continuam). `bannerUrl`/`bannerMobileUrl` padrão também passaram a apontar para ela. **Nada a mudar no Supabase para o banner aparecer** — mas se Araujo quiser, pode apagar/substituir o banner antigo na seção Banners do painel; o código já não depende mais disso.

### 2.2 "Frete grátis" empilhado um embaixo do outro no mobile
Causa: a faixa é renderizada por `setMarquee()` dentro de `.marquee-track`, mas as regras desse elemento (`display:flex`, `overflow:hidden`, animação `marquee`) existiam **só em `styles.css`** — que a home de `public/` **não carrega** (ela carrega só `store.css` + `theme-kairos.css`). Sem elas, os 4 spans da faixa quebravam linha e empilhavam no mobile.
Correção: regras do marquee recriadas em `theme-kairos.css` (que carrega por último nas duas cópias), com animação, `white-space:nowrap` e spans sem quebra. Também removi o `::after` que duplicava "Frete grátis • Rastreio • Compra segura" após cada span.

### 2.3 Categorias fora do alinhamento e barra de rolagem horizontal
Causa: carrosséis (`.scroller`, `#bestSellerGrid`, `#flashGrid`, `#videoGrid`) com margem negativa (`margin-inline: calc(-1 * var(--gut))`) e trilhos de categoria/departamentos sem limite de largura, somados à ausência de trava de rolagem na página.
Correção em `theme-kairos.css`: `overflow-x: clip` em `html,body` (com fallback para `hidden`), `min-width: 0` e `max-width: 100vw` nos containers, margem negativa dos carrosséis zerada no mobile, menu de departamentos em 2 colunas no mobile, trilhos com `max-width: 100%`. Os carrosséis continuam rolando **dentro** deles — só a página não rola mais para o lado.

### 2.4 Benefícios empilhados no mobile
A grade de benefícios já era 2 colunas até 900px em `store.css`, mas sem reforço no tema ela perdia para outras regras em telas estreitas. Reforçado em `theme-kairos.css`: sempre 2 colunas no mobile (inclusive abaixo de 380px, com texto e ícone menores), nunca 1 coluna empilhada.

### 2.5 Painel /admin voltou ao layout antigo (barra em cima)
Causa: `styles.css` (carregado pelo painel) colapsa a lateral a partir de **1024px**: `.admin-shell` vira 1 coluna, `.admin-sidebar` vira estática e `.admin-nav` vira flex horizontal com `overflow-x: auto` — exatamente a "barra em cima com barra de correr ruim". O `theme-kairos.css` da repaginação só pintava a lateral, não revogava esse colapso. O HTML do painel já tinha a lateral (`<aside class="admin-sidebar">`); o problema era só CSS.
Correção em `theme-kairos.css`: lateral mantida até 768px (240px + conteúdo, navegação em grade vertical); abaixo de 768px ela vira gaveta (drawer) fixa, aberta pelo botão "Menu" (classe `admin-menu-open` no body, já existente em `admin.js`). Tabelas com rolagem interna e cards com `min-width: 0` para não estourar a largura.

### 2.6 Layout antigo em algumas seções / melhorias perdidas
A home de `public/` nunca carregou `styles.css`/`premium-store.css`/`visual-upgrade.css` (só a raiz carrega), então parte do polimento antigo não existia ali — e o tema novo não cobria esses elementos. Recuperei no tema: passos "Como comprar" (`<li>` com número preto/dourado e borda laranja), títulos de seção, cabeçalho do catálogo e links "Ver todos" em laranja.

### 2.7 Fotos dos produtos
Padronização iniciada, sem trocar nenhuma foto original: foto do card com proporção fixa 1:1, `object-fit: contain`, fundo branco, sem distorção; `width="600" height="600"` na imagem do card (nas duas cópias de `app.js`) para não deslocar o layout enquanto carrega; mesmo tratamento aplicado às fotos do hero lateral, do modal e das miniaturas da galeria. Slugs, preços, nomes, links de produto e checkout externo não mudaram.

## 3. Arquivos alterados (branch `correcao-regressoes`)

- `theme-kairos.css` e `public/theme-kairos.css` (idênticos) — seção `CORRECAO-REGRESSOES` no fim: marquee, trava de rolagem, benefícios, categorias, fotos, layout recuperado e painel lateral/gaveta.
- `app.js` e `public/app.js` — `HERO_OPENING_BANNER` + `normalizeBanners()` com a abertura sempre em primeiro, `bannerUrl` padrão para a abertura, `width/height` na foto do card.
- `CORRECAO-REGRESSOES.md` (este arquivo).

Nada mudou em: slugs, URLs, preços, fotos originais, dados do Supabase, login do painel, APIs, credenciais e `vercel.json`.

## 4. Como testar (local)

```bash
cd ~/workspace/owner-repo && git checkout correcao-regressoes
cd public && python3 -m http.server 8898
# abrir http://127.0.0.1:8898/ — home, app.js, theme-kairos.css e a imagem devem dar 200
# conferir: faixa Frete Grátis em uma linha com movimento; banner novo primeiro;
# benefícios em 2 colunas; sem rolagem horizontal (testar em ~390px de largura);
# /admin.html abre com a lateral (em tela larga) e com o botão Menu (em tela estreita).
```
Checagens já feitas aqui: `node --check` nos dois `app.js` (OK); servidor local servindo home, tema, imagem e admin (200); `app.js` do preview cita a abertura 3 vezes. **Teste visual em viewport mobile (~390px) ainda precisa ser feito no navegador do usuário/pai, pois não há navegador local neste ambiente** — verificar: faixa, banner, benefícios, categorias e painel.

## 5. O que falta para publicar

1. Revisar a branch `correcao-regressoes` e aprovar.
2. Subir os 4 arquivos alterados + este documento para o GitHub na branch `correcao-regressoes` (upload pela interface web, como foi feito no PR #10 — o git local não tem permissão de push).
3. Abrir PR para `restore-site`, mergear.
4. A Vercel gera um Preview da `restore-site`; conferir a prévia no mobile e no desktop.
5. **Promover o preview para produção na Vercel** (a branch de produção da Vercel é `main`; o merge na `restore-site` só gera Preview — promover é o caminho seguro, como foi feito com a repaginação). A promoção pode pedir o código do autenticador da conta KAIROS SHOPPING.
6. Depois, no painel do Google Analytics (manual, o código não resolve): ativar "Excluir todo o tráfego de robôs e spiders conhecidos".

## 6. Pendência conhecida

O banner antigo do Supabase continua cadastrado em `settings.banners` (via `/api/catalog`). Ele agora aparece como segundo slide, depois da abertura — se Araujo quiser que ele suma de vez, basta apagar/substituir na seção Banners do painel, sem mexer no código.
