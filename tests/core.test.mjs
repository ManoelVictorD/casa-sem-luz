import {test} from "node:test"; import assert from "node:assert/strict";

import {CENAS,analisar,patente} from "../src/core.js";
test("seis cenas com três opções",()=>{assert.equal(CENAS.length,6); for(const c of CENAS) assert.equal(c.opções.length,3);});
test("cada cena tem uma opção de 100",()=>{for(const c of CENAS) assert.equal(c.opções.filter(o=>o.p===100).length,1);});
test("decisão certa pontua",()=>{const r=analisar({cena:"vela",opção:0,placar:0}); assert.equal(r.nível,"ok"); assert.match(r.itens[2].valor,/100/);});
test("decisão perigosa alerta",()=>{assert.equal(analisar({cena:"vela",opção:2,placar:0}).nível,"risco");});
test("patentes por faixa",()=>{assert.match(patente(600),/Guardi/); assert.match(patente(0),/Começando/);});
test("entrada extrema não quebra",()=>{const r=analisar({cena:"x",opção:99,placar:99999}); assert.ok(r.título);});
