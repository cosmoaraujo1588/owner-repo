// Teste local do fundo automatico de produto (Node, sem framework).
// Roda: node tests/fundo-produto.test.cjs
// O repo usa "type": "module", entao o pipeline (CommonJS) e carregado
// via vm com um `module` simulado. Cobre a funcao pura
// floodRemoveWhiteBorder de media-pipeline.js: o branco da borda some,
// o branco DENTRO do produto fica.
"use strict";
var assert = require("assert");
var fs = require("fs");
var path = require("path");
var vm = require("vm");
var sandbox = { module: { exports: {} }, console: console };
sandbox.window = undefined;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "media-pipeline.js"), "utf8"), sandbox);
var media = sandbox.module.exports;
var flood = media.floodRemoveWhiteBorder;

function img(w, h, fn) {
  var d = new Uint8ClampedArray(w * h * 4);
  for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
    var c = fn(x, y), o = (y * w + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = c.length > 3 ? c[3] : 255;
  }
  return d;
}
function alpha(d, w, x, y) { return d[(y * w + x) * 4 + 3]; }
var WHITE = [255, 255, 255], BLACK = [0, 0, 0];

// 1. Borda branca some; branco interno (cercado de preto) fica.
(function () {
  var d = img(7, 7, function (x, y) {
    if (x === 0 || y === 0 || x === 6 || y === 6) return WHITE; // borda
    if (x >= 2 && x <= 4 && y >= 2 && y <= 4) return WHITE;    // miolo branco (produto)
    return BLACK; // anel preto separando os dois brancos
  });
  var r = flood(d, 7, 7);
  assert.strictEqual(r.applied, true, "deveria aplicar");
  assert.strictEqual(r.removed, 24, "borda 7x7 tem 24 pixels");
  assert.strictEqual(alpha(d, 7, 0, 0), 0, "canto da borda some");
  assert.strictEqual(alpha(d, 7, 3, 0), 0, "meio da borda some");
  assert.strictEqual(alpha(d, 7, 3, 3), 255, "branco interno do produto fica");
  assert.strictEqual(alpha(d, 7, 1, 1), 255, "anel preto fica");
  console.log("ok 1: borda some, branco interno fica");
})();

// 2. Foto ja com fundo escuro: nao mexe em nada.
(function () {
  var d = img(5, 5, function (x, y) {
    if (x >= 1 && x <= 3 && y >= 1 && y <= 3) return WHITE; // produto branco no meio
    return [20, 20, 20];
  });
  var before = Buffer.from(d);
  var r = flood(d, 5, 5);
  assert.strictEqual(r.applied, false, "fundo escuro nao deve aplicar");
  assert.ok(Buffer.from(d).equals(before), "pixels intactos");
  console.log("ok 2: fundo escuro deixado como esta");
})();

// 3. Branco quase puro (halo de JPEG, 250/248/247) na borda tambem some.
(function () {
  var d = img(5, 5, function (x, y) {
    if (x === 0 || y === 0 || x === 4 || y === 4) return [250, 248, 247];
    return BLACK;
  });
  var r = flood(d, 5, 5);
  assert.strictEqual(r.applied, true);
  assert.strictEqual(alpha(d, 5, 2, 0), 0);
  console.log("ok 3: branco quase puro (JPEG) removido");
})();

// 4. Imagem quase toda branca (foto em branco): nao aplica, nao apaga tudo.
(function () {
  var d = img(5, 5, function () { return WHITE; });
  var r = flood(d, 5, 5);
  assert.strictEqual(r.applied, false, "imagem em branco nao deve aplicar");
  assert.strictEqual(alpha(d, 5, 2, 2), 255, "nada apagado");
  console.log("ok 4: imagem quase toda branca protegida");
})();

// 5. Borda do recorte suavizada: pixel esbranquicado (220) vizinho do
// removido ganha transparencia parcial, sem sumir de vez.
(function () {
  var d = img(5, 5, function (x, y) {
    if (x === 0 || y === 0 || x === 4 || y === 4) return WHITE;
    if (x === 1 && y === 1) return [220, 220, 220];
    return BLACK;
  });
  flood(d, 5, 5);
  var a = alpha(d, 5, 1, 1);
  assert.ok(a > 0 && a < 255, "halo suavizado, alpha=" + a);
  console.log("ok 5: halo da borda suavizado (alpha=" + a + ")");
})();

console.log("fundo-produto: todos os testes passaram");

// 6. Halo: o alfa desfocado espalha brilho para fora do recorte (vizinho
// do produto ganha alfa > 0) e o centro do produto continua opaco.
(function () {
  var blur = media.boxBlurAlpha, halo = media.haloImageData;
  assert.strictEqual(typeof blur, "function", "boxBlurAlpha exportado");
  assert.strictEqual(typeof halo, "function", "haloImageData exportado");
  var a = new Uint8ClampedArray(25); // 5x5, so o pixel central opaco
  a[12] = 255;
  var b = blur(a, 5, 5, 1);
  // Box blur espalha o alfa (media dos 9 vizinhos): centro cai para ~28,
  // vizinhos ganham o mesmo valor, e a soma total se mantem (~255).
  assert.ok(b[12] > 0 && b[12] < 255, "centro espalhado, alpha=" + b[12]);
  assert.ok(b[11] > 0 && b[11] < 255, "vizinho ganha brilho parcial, alpha=" + b[11]);
  var soma = 0; for (var i = 0; i < 25; i++) soma += b[i];
  assert.ok(soma >= 250 && soma <= 260, "soma do alfa preservada, soma=" + soma);
  assert.ok(b[0] === 0, "canto longe continua sem brilho");
  var hd = halo(a, 5, 5, 1, 0.55, 255, 170, 80);
  assert.strictEqual(hd[12 * 4], 255, "halo laranja no centro (R=255)");
  assert.strictEqual(hd[12 * 4 + 1], 170, "halo laranja no centro (G=170)");
  assert.ok(hd[12 * 4 + 3] > 0 && hd[12 * 4 + 3] < 255, "halo com alfa parcial no centro");
  assert.ok(hd[11 * 4 + 3] > 0, "halo tem alfa no vizinho");
  console.log("ok 6: halo espalha brilho em volta do recorte");
})();

// 7. Ampliacao: a caixa do alfa e o produto de verdade (ignora as
// margens transparentes) e o encaixe leva o produto a ~85% do quadrado.
(function () {
  var box = media.alphaBoundingBox, fit = media.fitProduct;
  assert.strictEqual(typeof box, "function", "alphaBoundingBox exportado");
  assert.strictEqual(typeof fit, "function", "fitProduct exportado");
  var a = new Uint8ClampedArray(10000); // 100x100, produto 30x30 no meio
  for (var y = 35; y <= 64; y++) for (var x = 35; x <= 64; x++) a[y * 100 + x] = 255;
  var b = box(a, 100, 100);
  assert.strictEqual(b.x, 35, "caixa x"); assert.strictEqual(b.y, 35, "caixa y");
  assert.strictEqual(b.w, 30, "caixa w"); assert.strictEqual(b.h, 30, "caixa h");
  var f = fit(30, 30, 100, 100, 0.85);
  assert.ok(Math.abs(f.scale - 85 / 30) < 0.01, "escala amplia o produto pequeno, scale=" + f.scale);
  assert.ok(Math.abs(f.fillAfter - 0.85) < 0.01, "produto passa a ocupar ~85%, fillAfter=" + f.fillAfter);
  assert.ok(f.fillBefore < 0.35, "produto antes ocupava pouco, fillBefore=" + f.fillBefore);
  assert.strictEqual(box(new Uint8ClampedArray(100), 10, 10), null, "alfa vazio nao tem caixa");
  var full = new Uint8ClampedArray(100); full.fill(255);
  var bf = box(full, 10, 10);
  assert.strictEqual(bf.x, 0); assert.strictEqual(bf.y, 0);
  assert.strictEqual(bf.w, 10); assert.strictEqual(bf.h, 10);
  var f2 = fit(10, 10, 10, 10, 0.85);
  assert.ok(f2.scale < 1, "produto grande encolhe levemente para caber a margem, scale=" + f2.scale);
  console.log("ok 7: caixa do alfa + ampliacao para ~85%");
})();

// 8. Ampliacao nao corta: produto retangular (largo) mantem a proporcao
// e cabe no quadrado com margem nos dois lados.
(function () {
  var fit = media.fitProduct;
  var f = fit(200, 100, 800, 800, 0.85); // produto largo, pequeno na foto
  assert.ok(Math.abs(f.destW - 680) < 2, "lado maior vai a 680px, destW=" + f.destW);
  assert.ok(Math.abs(f.destH - 340) < 2, "lado menor mantem a proporcao, destH=" + f.destH);
  assert.strictEqual(f.dx, 60, "centralizado na horizontal");
  assert.strictEqual(f.dy, 230, "centralizado na vertical");
  console.log("ok 8: ampliacao sem corte e sem distorcao");
})();

// 9. bytesToText: converte 300 mil bytes sem estourar a pilha (o bug do
// envio de video: String.fromCharCode.apply com 262144 argumentos).
(function () {
  var toText = media.bytesToText;
  assert.strictEqual(typeof toText, "function", "bytesToText exposta");
  var big = new Uint8Array(300000);
  for (var i = 0; i < big.length; i++) big[i] = 65 + (i % 26); // A-Z repetido
  var t = toText(big);
  assert.strictEqual(t.length, 300000, "tamanho preservado");
  assert.strictEqual(t.slice(0, 3), "ABC", "inicio certo");
  assert.strictEqual(t.slice(-3), "JKL", "fim certo");
  assert.strictEqual(toText(new Uint8Array([72, 105])).length, 2, "pequeno tambem funciona");
  console.log("ok 9: bytesToText em pedacos, sem estouro de pilha");
})();

console.log("fundo-produto com sombra: todos os testes passaram");
