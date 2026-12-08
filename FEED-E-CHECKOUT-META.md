# Feed e checkout da Meta — Kairós Shopping

Data: 2026-12-08. Branch: `feed-e-checkout-meta`.

## O problema

A Loja do Facebook foi criada com 22 produtos importados dos posts da
página. Vários ficaram "Não qualificado" (sem imagem, sem preço ou com
R$ 0,00) e a aba Loja não aparece na página. Além disso, a finalização da
compra estava "Não configurado": a Meta exige um endpoint de checkout no
site que leia os parâmetros dela — colar só a página inicial não serve.

## A decisão do dono (2026-12-08)

São duas opções, e ele escolheu a primeira:

1. **Link do produto** — a pessoa vai para o link do produto na loja
   (`/produto/<slug>`), vê foto, preço e o botão Comprar, que abre o
   checkout de pagamento daquele produto.
2. Direto para o checkout de pagamento — **não usar**.

Isso vale para a aba Compartilhar, para o catálogo (feed) e para o
endpoint de checkout da Meta. A aba Compartilhar já usava o link do
produto (`productUrl` em `public/app.js`); o feed e o endpoint foram
feitos com a mesma regra.

## O que foi criado

- `api/_meta-shop.js` — funções puras e testadas: gera as linhas do feed,
  lê os parâmetros da Meta (`products=ID:qtd,ID:qtd`, `content_ids` e
  `id` único) e resolve a foto local com fundo preto/laranja.
- `api/meta-feed.js` — `GET /api/meta-feed`. Devolve os produtos ativos
  em TSV (formato Google Shopping aceito pela Meta), com `id` do painel,
  título, descrição, `link` da página do produto, `image_link` da foto
  preto/laranja do site, preço em BRL, `availability: in stock`,
  `condition: new`, marca "Kairos Shopping". Só entram produtos
  vendáveis (nome, preço > 0 e checkout https válido). Testado com o
  catálogo ao vivo: **33 linhas, 0 imagens/links/preços fora do padrão**.
- `api/meta-checkout.js` — `GET /api/meta-checkout`. Recebe o carrinho
  da Meta e redireciona (302) para a página do produto na loja do
  primeiro item. Sem produto reconhecido ou sem parâmetros (caso do
  teste da Meta), vai para a página inicial. O cupom da Meta não é
  aplicado: os checkouts externos não recebem cupom. Com vários
  produtos no carrinho, vai para a página do primeiro — cada produto tem
  seu próprio checkout externo, não dá para juntar num carrinho só.

## Horário da loja

O dono informou que a loja é **24 horas, sempre aberta**. A página do
Facebook já estava marcada como "sempre aberto" — está certo, e não
precisa de endereço comercial para isso. O horário de atendimento ao
cliente (seg-sex 08h-18h, sáb 08h-12h) é separado e continua na página
de contato do site.

## Consolidacao — limite de 12 funcoes do plano Hobby (2026-12-08)

O PR #28 (merge 0c0ac79) juntou o feed e o checkout, mas o deploy da
Vercel falhou: o plano Hobby permite no maximo 12 funcoes serverless e
a loja ja tinha 12 — com as 2 novas, foram 14. Em vez de assinar o
plano Pro (pago), o dono escolheu consolidar sem pagar:

- `api/meta-feed.js` + `api/meta-checkout.js` viraram uma funcao so,
  `api/meta.js`, que atende as duas rotas por `?route=feed|checkout`.
- `api/public-analytics.js` foi removido: era uma copia de uma linha de
  `api/public-stats.js` e nada no site chamava `/api/public-analytics`
  (o monitoramento usa `/api/public-stats`).
- `vercel.json` ganhou rewrites para os enderecos publicos continuarem
  iguais: `/api/meta-feed` → `/api/meta?route=feed`,
  `/api/meta-checkout` → `/api/meta?route=checkout` e
  `/api/public-analytics` → `/api/public-stats`.
- Total: 12 funcoes (admin-login, catalog, config, events,
  institutional-page, leads, meta, product-page, public-stats,
  storefront-dynamic, traffic-test, upload). Branch:
  `consolidar-funcoes-meta`.

## Para concluir (depois do deploy)

1. Publicar esta branch e promover para produção.
2. No Gerenciador de Comércio, no catálogo 1692689152554940, adicionar
   a fonte de dados por URL: `https://www.kairosshopping.com.br/api/meta-feed`
   (atualização programada) e remover os produtos importados dos posts
   que ficaram "Não qualificado".
3. Em Configurações da loja > URL de finalização da compra, cadastrar
   `https://www.kairosshopping.com.br/api/meta-checkout`, marcar que o
   endpoint foi criado e rodar a ferramenta de validação da Meta.
4. Aguardar a revisão da Meta e conferir se a aba Loja aparece na página.
