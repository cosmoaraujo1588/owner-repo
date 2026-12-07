# Fotos com sombra — fundo preto/laranja + halo em volta do produto

Data: 2026-12-07. Branch: `fotos-com-sombra`, a partir de `restore-site` @ `db41250`
(merge do PR #15). Formato aprovado pelo dono: fundo diagonal preto `#0b0b0c` /
laranja `#ff6a00` e `#ff8c28` COM um brilho/sombra laranja suave em volta do
produto, para o produto preto não se fundir com o fundo preto. Amostra aprovada:
`~/workspace/instagram/fundo-teste/camisa-com-sombra.webp`.

**Nada foi publicado.** Só trabalho local: imagens, painel e este relatório.
Para ir ao ar, subir a branch, abrir PR para `restore-site`, testar o preview
e promover para produção (a promoção pode pedir o código do autenticador).

## 1. As 30 fotos reprocessadas com halo

Método: recorte com rembg u2net (modelo leve, imagem a no máximo 800 px, uma por
vez — o modelo bria-rmbg não foi usado, ele estoura a memória). Composição:
fundo diagonal preto/laranja + sombra escura suave (alfa desfocado, 45%) +
brilho laranja `#ffaa50` (alfa desfocado, 55%) em volta do recorte.
Script: `~/workspace/instagram/fundo-todos/processar-sombra.py`.
Arquivos sobrescritos com os mesmos nomes em `assets/produtos/` e
`public/assets/produtos/` (o mapa `KAIROS_LOCAL_PRODUCT_IMAGES` em `app.js`
continua valendo, sem mudança de código na loja).

Conferência visual: 5 fotos olhadas uma por uma — camisa preta, fone P9 preto,
babá eletrônica (branco interno preservado), joelheiras e bolsa térmica. Em
todas o halo separa o produto do fundo; os produtos pretos (camisa e fone)
ficaram bem destacados.

| Produto | Preço | Arquivo |
|---|---|---|
| PAR de Joelheiras de Compressão Ortopédica - MWKS 6906 | R$ 79,90 | `par-de-joelheiras-de-compressao-ortopedica-mwks-6906.webp` |
| Babá Eletrônica Digital com Câmera VB601 | R$ 328,90 | `baba-eletronica-digital-com-camera-vb601-visao-noturna-monitoramento.webp` |
| Bolsa Térmica Lancheira para Marmita (Cores Sortidas) | R$ 60,90 | `bolsa-termica-lancheira-para-marmita-com-bolso-lateral-cores-sortidas.webp` |
| Massageador Elétrico Cabeça e Corpo JF24 | R$ 119,90 | `massageador-eletrico-cabeca-e-corpo-recarregavel-3-velocidades-com-4-cabecas-de-massagem-bivolt-cores-sortidas-a-jf24.webp` |
| Removedor de Pelos e Papa Bolinha Elétrico | R$ 89,90 | `removedor-de-pelos-e-papa-bolinha-eletrico-recarregavel-alta-performance.webp` |
| Kit 10 Envelopes Oficiais Panini Copa 2026 | R$ 132,99 | `kit-10-envelopes-oficiais-panini-copa-do-mundo-fifa-2026-70-figurinhas.webp` |
| Álbum Copa do Mundo FIFA 2026 | R$ 89,90 | `album-copa-do-mundo-fifa-2026-livro-ilustrado-colecionavel.webp` |
| 1 Envelope Panini de Figurinhas Copa 2026 | R$ 59,90 | `1-envelope-panini-de-figurinhas-com-7-cromos-copa-do-mundo-fifa-2026.webp` |
| Mini Aspirador Automotivo Portátil | R$ 89,90 | `mini-aspirador-automotivo-portatil-recarregavel-premium-potencia-e-praticidade-ao-seu-alcance.webp` |
| Conjunto de 12 Peças Torcedor Copa 2026 | R$ 129,90 | `conjunto-de-12-pecas-torcedor-copa-do-mundo-2026.webp` |
| Jarra Garrafa Térmica 1L - Preto (Termômetro Digital) | R$ 109,90 | `jarra-garrafa-termica-1l-preto-com-termometro-digital.webp` |
| P9 - Fone De Ouvido Bluetooth Air - PRETO | R$ 89,90 | `p9-fone-de-ouvido-bluetooth-air-s-fio-wireless-headphone-aj-d24-preto.webp` |
| Controle Sem Fio para PlayStation 4 | R$ 119,90 | `controle-sem-fio-para-playstation-4-com-iluminacao-led-e-conexao-wireless.webp` |
| Mini Pistola de Massagem Elétrica | R$ 109,90 | `mini-pistola-de-massagem-eletrica-com-acessorios-e-6-modos-de-velocidade-cores-sortidas.webp` |
| Relógio Digital SKMEI | R$ 59,90 | `relogio-digital-skmei.webp` |
| Mini Projetor Portátil LED 1080p YG300 | R$ 279,90 | `mini-projetor-portatil-led-1080p-600-lumens-hdmi-yg300.webp` |
| Escova Alisadora Elétrica Bivolt - PRETA | R$ 89,90 | `preto-escova-alisadora-eletrica-bivolt.webp` |
| Calcinha feminina tamanho grande | R$ 119,90 | `calcinha-feminina-tamanho-grande-respiravel-com-embalagem-individual.webp` |
| Mini Massageador Elétrico Pescoço | R$ 69,90 | `mini-massageador-eletrico-portatil-recarregavel-eletroterapia-pescoco.webp` |
| Gel de massagem corporal | R$ 89,90 | `gel-de-massagem-corporal-para-joelhos-ombros-e-articulacoes.webp` |
| Camisa masculina manga longa Tam 43 | R$ 159,90 | `camisa-masculina-manga-longa-stretch-antiamassado-corte-europeu-tam-43.webp` |
| Jogo de Ferramentas com 46 Peças Aço | R$ 99,90 | `jogo-de-ferramentas-com-46-pecas-soquete-aco-c-maleta-uso-automotivel-e-domestico-cores-sortidas.webp` |
| Adesivo de Silicone Anti Rugas | R$ 129,00 | `adesivo-de-silicone-anti-rugas.webp` |
| Bracelete Feminino Vintage com Pérolas | R$ 81,90 | `bracelete-feminino-vintage-com-perolas-e-detalhes-dourados-estilo-europeu.webp` |
| Rede Pisca Pisca Natal 96 LEDs 1,5M | R$ 93,90 | `rede-pisca-pisca-natal-96-leds-1-5m-branco-frio-110v-bp-n016.webp` |
| Projetor de Natal Astronauta Bivolt | R$ 129,90 | `projetor-de-natal-astronauta-bivolt.webp` |
| Esfoliante Facial 2.0 para Skincare | R$ 170,00 | `esfoliante-facial-2-0-para-skincare.webp` |
| Fone De Ouvido Bluetooth Air - PRATA - P9 | R$ 89,90 | `fone-de-ouvido-bluetooth-air-s-fio-wireless-headphone-aj-d24-prata-p9.webp` |
| Ferro de Passar a Vapor AJ-120 | R$ 89,90 | `produto-ferro-de-passar-a-vapor-aj-120-cores-sortidas.webp` |
| Kit Skincare Completo | R$ 129,90 | `kit-skincare-completo-com-serum-de-niacinamida-limpeza-tonico-e-creme-facial.webp` |

Fora desta entrega (continuam com a foto original branca): pincel de base 170,
calça legging rosa e aparador de pelos nariz.

## 2. Conversão automática no painel (upload → Supabase)

A conversão automática já existia na branch `fundo-produto-automatico`
(commit `7c4df1e`, nunca publicada) e foi trazida para esta branch, agora COM
o halo. Em `media-pipeline.js` e `public/media-pipeline.js` (idênticos):

- `floodRemoveWhiteBorder()`: remove SÓ o branco conectado à borda da foto
  (flood-fill/BFS). O branco DENTRO do produto não é tocado. Proteções: menos
  de 25% de branco na borda (foto já com fundo escuro) → deixa como está;
  mais de 95% removido → não aplica. Sem limiar global de branco.
- `boxBlurAlpha()` / `haloImageData()` (novos, puros e testados): desfocam o
  alfa do recorte e montam a sombra escura (45%) e o brilho laranja `#ffaa50`
  (55%) em volta do produto.
- `prepareProductCanvas()`: pinta o fundo diagonal, desenha sombra + brilho e
  cola o recorte por cima. Se o halo falhar, o fundo continua sem ele; se os
  pixels não puderem ser lidos, a foto original segue — o upload nunca quebra
  por causa da conversão.
- Só `purpose === "product-image"` passa por aqui. Banners e vídeos não mudam.
  A miniatura usa a imagem já convertida. O resultado traz
  `backgroundConverted: true` quando o fundo foi trocado.

Fluxo quando o dono sobe a foto no painel: ele escolhe a foto do fornecedor
(fundo branco) → o painel recorta o fundo e compõe o preto/laranja com halo
**no navegador, antes de enviar** → a foto convertida vai para o Supabase
(bucket `kairos-public`) → o sistema confere a URL pública antes de confirmar
→ o site passa a mostrar a foto nova. A foto original com fundo branco não é
a que vai para o Supabase.

## 3. Testes

- `node --check` em `media-pipeline.js` e `public/media-pipeline.js`: OK.
- `node tests/fundo-produto.test.cjs`: 8/8 passaram (borda some, branco
  interno fica, fundo escuro intacto, branco quase puro removido, imagem em
  branco protegida, halo espalha brilho em volta do recorte, caixa do alfa +
  ampliação para ~85%, ampliação sem corte e sem distorção).
- Servidor local estático na pasta `public/`: home 200, imagem da camisa com
  sombra 200, `media-pipeline.js` servido com o halo.

## 6. Ampliação do produto (07/12/2026)

Pedido do dono: às vezes a foto do fornecedor vem com o produto pequeno
na imagem — muito fundo em volta, pouco produto. O problema, na maioria
dos casos, não é resolução (quase todas as originais têm 1200px): é o
produto ocupar pouco espaço dentro da foto.

O que foi feito, no painel e no lote:
- Depois do recorte do fundo, a conversão corta as margens transparentes
  que sobraram — a caixa do alfa é o produto de verdade — e amplia o
  produto para ocupar ~85% do quadrado final, sem cortar nada e sem
  distorcer (funções puras `alphaBoundingBox` e `fitProduct` em
  `media-pipeline.js`, testadas nos testes 7 e 8). O halo é calculado
  depois, em volta do produto já ampliado.
- Ampliação com suavização de alta qualidade e leve nitidez quando
  amplia; foto original pequena (ex.: menor que 600px no maior lado)
  fica maior e mais legível, mas **ampliar não cria detalhe que não
  existe na foto original** — não é milagre, é só o produto maior no
  campo da foto. O resultado traz `enlarged`, `fillBefore` e `fillAfter`.
- As 30 fotos do lote foram reprocessadas com o mesmo passo
  (script `~/workspace/instagram/fundo-todos/processar-ampliar.py`,
  dados em `ampliacao.json`) e sobrescritas com os mesmos nomes em
  `assets/produtos/` e `public/assets/produtos/`. Fundo diagonal e halo
  sem mudança.

Produtos que mais melhoraram (ocupação do quadrado antes -> depois):
- Ferro de Passar a Vapor AJ-120: 49% -> 85% (ampliação 1,71x)
- Bracelete Feminino com Pérolas: 52% -> 85% (1,62x)
- Esfoliante Facial (original 538x357, a menor do lote): ampliado 1,46x,
  agora preenche o campo; conferido visualmente, sem artefato visível
- Fone P9 prata (original 900x1600): 63% -> 85% (1,32x)
- Relógio SKMEI: 74% -> 85% (1,12x)
- Mini projetor (original 932x603): conferido visualmente, preenche o campo
- Camisa preta: conferida visualmente, halo separa do fundo preto

Originais pequenas do lote: esfoliante 538x357, mini projetor 932x603,
jarra 950x950, mini aspirador 950x950. O aparador (397x534) está fora do
lote (foto problemática) e segue com a foto original.

Conferência visual após a ampliação (6 fotos): esfoliante, bracelete,
mini projetor, ferro, camisa preta e fone P9 preto — todas com o produto
maior no campo, halo intacto e sem corte.

## 4. Como testar no preview e no painel

Preview (após subir a branch e abrir o PR):
- Home: os 30 cards com o fundo novo e o brilho em volta do produto; conferir
  a camisa e o fone P9 preto (não podem se fundir com o fundo).
- Página de um produto (ex.: babá eletrônica): foto nova com halo.
- Pincel, legging e aparador: continuam com a foto original.

Painel (após publicar): subir uma foto de produto com fundo branco (ex.: uma
foto nova do fornecedor) e conferir no Supabase e na página do produto que ela
chegou recortada sobre o fundo preto/laranja com halo; subir uma foto já com
fundo escuro e confirmar que ela continua igual.

## 5. Pendente (fora desta branch)

- A versão invertida (laranja ~80% / preto ~30%) foi aprovada como opção para
  anúncios pagos depois, não para a loja. A amostra está em
  `~/workspace/instagram/fundo-teste/camisa-invertida.webp` — ainda não foi
  gerada para os outros produtos.
- As 3 fotos problemáticas (pincel, legging, aparador) seguem com a foto
  original; o ideal é subir uma foto limpa do produto no painel.
