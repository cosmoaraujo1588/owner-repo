# Fotos com fundo preto/laranja no site — 30 produtos

Data: 2026-12-07. Branch local: `fotos-fundo-preto-laranja` (a partir de
`restore-site` @ 299104e, merge do PR #14). **Nada foi publicado ainda** — falta
subir a branch, abrir o PR para `restore-site`, testar o preview e promover
para produção (o que pode pedir o código do autenticador de Araujo).

## O que foi feito

As 30 fotos classificadas **BOM** no relatório
`~/workspace/instagram/fundo-todos/RELATORIO.md` (remoção de fundo com rembg
u2net + fundo diagonal preto `#0b0b0c` / laranja `#ff6a00` e `#ff8c28`) agora
são servidas do próprio site e exibidas no lugar da foto original do Supabase.

- **Imagens:** as 30 `.webp` copiadas para `public/assets/produtos/` **e**
  `assets/produtos/` (as duas cópias sincronizadas, como nas PRs #10–#14;
  ~1 MB no total). Nenhuma foto original foi apagada ou substituída no
  Supabase — a troca é só na exibição.
- **Mapa:** em `app.js` e `public/app.js` (idênticos no trecho), o mapa
  `KAIROS_LOCAL_PRODUCT_IMAGES` liga o nome do arquivo original no Supabase
  ao arquivo local `./assets/produtos/<slug>.webp`, e a função
  `kairosLocalImage()` faz a troca. Ela é aplicada em `sanitizeProducts()`
  (imagem principal **e** galeria), que é o ponto por onde passam todos os
  produtos do catálogo — por isso a foto nova aparece nos cards da home e do
  catálogo, no modal e na página de produto. Se a URL não estiver no mapa, a
  imagem original é usada como antes.
- **`api/product-page.js`:** o mesmo mapa (`LOCAL_PRODUCT_IMAGES`) é usado em
  `injectProductMeta()`, para a `og:image` e o JSON-LD da página de produto
  também apontarem para a foto nova (prévia ao compartilhar o link).
- **Não mudou:** nomes, preços, links, checkout, banner, `theme-kairos.css`,
  `media-pipeline.js` (a conversão automática no upload é outro trabalho,
  branch `fundo-produto-automatico`) e a branch `main`.

## Os 30 produtos (BOM)

| # | Produto | Preço | Arquivo local |
|---|---|---|---|
| 1 | PAR de Joelheiras de Compressão Ortopédica - MWKS 6906 | R$ 79,90 | `par-de-joelheiras-de-compressao-ortopedica-mwks-6906.webp` |
| 2 | Babá Eletrônica Digital com Câmera VB601 – Visão Noturna, Monitoramento | R$ 328,90 | `baba-eletronica-digital-com-camera-vb601-visao-noturna-monitoramento.webp` |
| 3 | Bolsa Térmica Lancheira para Marmita com Bolso Lateral - (Cores Sortidas) | R$ 60,90 | `bolsa-termica-lancheira-para-marmita-com-bolso-lateral-cores-sortidas.webp` |
| 4 | Massageador Elétrico Cabeça e Corpo Recarregável 3 Veloc. com 4 cabeças de massagem bivolt | R$ 119,90 | `massageador-eletrico-cabeca-e-corpo-recarregavel-3-velocidades-com-4-cabecas-de-massagem-bivolt-cores-sortidas-a-jf24.webp` |
| 5 | Removedor de Pelos e Papa Bolinha Elétrico Recarregável - Alta Performance | R$ 89,90 | `removedor-de-pelos-e-papa-bolinha-eletrico-recarregavel-alta-performance.webp` |
| 6 | Kit 10 Envelopes Oficiais Panini Copa do Mundo FIFA 2026 - 70 Figurinhas | R$ 132,99 | `kit-10-envelopes-oficiais-panini-copa-do-mundo-fifa-2026-70-figurinhas.webp` |
| 7 | Álbum Copa do Mundo FIFA 2026 - Livro Ilustrado Colecionável | R$ 89,90 | `album-copa-do-mundo-fifa-2026-livro-ilustrado-colecionavel.webp` |
| 8 | 1 Envelope Panini de Figurinhas com 7 CROMOS Copa do Mundo FIFA 2026 | R$ 59,90 | `1-envelope-panini-de-figurinhas-com-7-cromos-copa-do-mundo-fifa-2026.webp` |
| 9 | Mini Aspirador Automotivo Portátil Recarregável Premium | R$ 89,90 | `mini-aspirador-automotivo-portatil-recarregavel-premium-potencia-e-praticidade-ao-seu-alcance.webp` |
| 10 | Conjunto de 12 Peças Torcedor Copa do Mundo 2026 | R$ 129,90 | `conjunto-de-12-pecas-torcedor-copa-do-mundo-2026.webp` |
| 11 | Jarra Garrafa Térmica 1L - Preto (COM Termômetro Digital) | R$ 109,90 | `jarra-garrafa-termica-1l-preto-com-termometro-digital.webp` |
| 12 | P9 - Fone De Ouvido Bluetooth Air - S/ Fio Wireless Headphone \| AJ-D24 - PRETO | R$ 89,90 | `p9-fone-de-ouvido-bluetooth-air-s-fio-wireless-headphone-aj-d24-preto.webp` |
| 13 | Controle Sem Fio para PlayStation 4 - Com Iluminação LED e Conexão Wireless | R$ 119,90 | `controle-sem-fio-para-playstation-4-com-iluminacao-led-e-conexao-wireless.webp` |
| 14 | Mini Pistola de Massagem Elétrica com Acessórios e 6 Modos de Velocidade (Cores Sortidas) | R$ 109,90 | `mini-pistola-de-massagem-eletrica-com-acessorios-e-6-modos-de-velocidade-cores-sortidas.webp` |
| 15 | Relógio Digital SKMEI | R$ 59,90 | `relogio-digital-skmei.webp` |
| 16 | Mini Projetor Portátil LED 1080p 600 Lumens HDMI YG300 | R$ 279,90 | `mini-projetor-portatil-led-1080p-600-lumens-hdmi-yg300.webp` |
| 17 | Escova Alisadora Elétrica Bivolt - PRETA | R$ 89,90 | `preto-escova-alisadora-eletrica-bivolt.webp` |
| 18 | Calcinha feminina tamanho grande respiravel com embalagem individual | R$ 119,90 | `calcinha-feminina-tamanho-grande-respiravel-com-embalagem-individual.webp` |
| 19 | Mini Massageador Elétrico Portátil Recarregável Eletroterapia Pescoço | R$ 69,90 | `mini-massageador-eletrico-portatil-recarregavel-eletroterapia-pescoco.webp` |
| 20 | Gel de massagem corporal para joelhos ombros e articulacoes | R$ 89,90 | `gel-de-massagem-corporal-para-joelhos-ombros-e-articulacoes.webp` |
| 21 | Camisa masculina manga longa stretch antiamassado corte europeu Tam 43 | R$ 159,90 | `camisa-masculina-manga-longa-stretch-antiamassado-corte-europeu-tam-43.webp` |
| 22 | Jogo de Ferramentas com 46 Peças Aço | R$ 99,90 | `jogo-de-ferramentas-com-46-pecas-soquete-aco-c-maleta-uso-automotivel-e-domestico-cores-sortidas.webp` |
| 23 | Adesivo de Silicone Anti Rugas | R$ 129,00 | `adesivo-de-silicone-anti-rugas.webp` |
| 24 | Bracelete Feminino Vintage com Pérolas e Detalhes Dourados Estilo Europeu | R$ 81,90 | `bracelete-feminino-vintage-com-perolas-e-detalhes-dourados-estilo-europeu.webp` |
| 25 | Rede Pisca Pisca Natal 96 LEDs 1,5M Branco Frio - 110V - BP-N016 | R$ 93,90 | `rede-pisca-pisca-natal-96-leds-1-5m-branco-frio-110v-bp-n016.webp` |
| 26 | Projetor de Natal Astronauta Bivolt | R$ 129,90 | `projetor-de-natal-astronauta-bivolt.webp` |
| 27 | Esfoliante Facial 2.0 para Skincare | R$ 170,00 | `esfoliante-facial-2-0-para-skincare.webp` |
| 28 | Fone De Ouvido Bluetooth Air - S/ Fio Wireless Headphone \| AJ-D24 - PRATA - P9 | R$ 89,90 | `fone-de-ouvido-bluetooth-air-s-fio-wireless-headphone-aj-d24-prata-p9.webp` |
| 29 | Produto: Ferro de Passar a Vapor AJ-120 - Cores Sortidas | R$ 89,90 | `produto-ferro-de-passar-a-vapor-aj-120-cores-sortidas.webp` |
| 30 | Kit Skincare Completo com Sérum de Niacinamida, Limpeza, Tônico e Creme Facial | R$ 129,90 | `kit-skincare-completo-com-serum-de-niacinamida-limpeza-tonico-e-creme-facial.webp` |

## Fora desta entrega (continuam com a foto original branca)

- Pincel de base 170 (R$ 88,90) — montagem com texto, versão com fundo novo ficou falhada.
- Calça Legging rosa (R$ 89,90) — o recorte apagou a legging.
- Aparador de pelos nariz (R$ 59,90) — a versão alternativa flood ficou boa e pode entrar depois, com decisão do dono.

## Testes feitos

- `node --check` em `app.js`, `public/app.js` e `api/product-page.js`: OK.
- Servidor local estático na pasta `public/`: home 200, `app.js` 200,
  `theme-kairos.css` 200, 4 imagens locais amostradas 200 (camisa, babá,
  joelheiras, kit skincare) e banner 200.
- Conferência automática do mapa: 30 entradas, cada uma ligada ao arquivo
  original do Supabase e ao `.webp` local nas duas cópias; os 3 produtos fora
  do lote não têm entrada nem arquivo local.
- Teste visual no navegador (preview da Vercel, ~390 px no celular) **não**
  foi feito aqui — fazer no preview antes de promover.

## Como testar no preview

1. Abrir a home e conferir os cards: as 30 fotos devem aparecer com o fundo
   diagonal preto/laranja, sem o branco de antes.
2. Clicar num produto (ex.: babá eletrônica, R$ 328,90) e conferir o modal e
   a página de produto — a mesma foto nova.
3. Conferir os 3 fora do lote (pincel, legging, aparador): devem continuar
   com a foto original, sem quebrar.
4. Conferir que nomes, preços, selo "Frete grátis" e o botão de compra não
   mudaram.
