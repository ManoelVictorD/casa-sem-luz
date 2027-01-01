import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validarFonte } from "../scripts/contrato-dados.mjs";

const fonte = JSON.parse(readFileSync(new URL("../data/fonte.json", import.meta.url), "utf8"));

test("contrato de dados: fonte versionada dentro do esquema", () => {
  assert.deepEqual(validarFonte(fonte), []);
});

test("contrato de dados: campo fora do esquema reprova", () => {
  assert.ok(validarFonte({ ...fonte, extra: 1 }).some((e) => e.includes("extra")));
});

test("contrato de dados: validade anterior a atualizacao reprova", () => {
  const erros = validarFonte({ ...fonte, valido_ate: "2026-01-01" });
  assert.ok(erros.some((e) => e.includes("valido_ate")));
});

test("contrato de dados: data malformada e linha invalida reprovam", () => {
  const erros = validarFonte({ ...fonte, atualizado_em: "31/12/2026", linha_panel: 0 });
  assert.equal(erros.length, 2);
});
