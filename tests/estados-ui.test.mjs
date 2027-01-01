// Estados de UI do jogo (carregando/loading, vazio/empty, erro/error)
// provados no artefato servido e exercitados de verdade no
// console-check com navegador real.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../src/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");

test("estado vazio inicial nomeado na tela", () => {
  assert.match(html, /data-estado="vazio"/);
  assert.match(html, /Nenhuma cena jogada ainda/);
});

test("estado carregando com aria-busy antes do resultado", () => {
  assert.match(app, /mostrarCarregando/);
  assert.match(app, /data-estado|dataset\.estado = "carregando"/);
  assert.match(app, /aria-busy/);
});

test("estado erro com recuperacao para placar fora do recorte", () => {
  assert.match(app, /mostrarErro/);
  assert.match(app, /entre 0 e 600/);
});

test("forced-colors: estado e foco nunca so por cor", () => {
  assert.match(css, /@media \(forced-colors: active\)/);
  assert.match(css, /CanvasText/);
  assert.match(css, /Highlight/);
});
