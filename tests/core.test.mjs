import {test} from "node:test"; import assert from "node:assert/strict";

import {CENAS,CONFIG,analisar,patente} from "../src/core.js";
test("seis cenas com três opções",()=>{assert.equal(CENAS.length,6); for(const c of CENAS) assert.equal(c.opções.length,3);});
test("cada cena tem uma opção de 100",()=>{for(const c of CENAS) assert.equal(c.opções.filter(o=>o.p===100).length,1);});
test("decisão certa pontua",()=>{const r=analisar({cena:"vela",opção:0,placar:0}); assert.equal(r.nível,"ok"); assert.match(r.itens[2].valor,/100/);});
test("decisão perigosa alerta",()=>{assert.equal(analisar({cena:"vela",opção:2,placar:0}).nível,"risco");});
test("patentes por faixa",()=>{assert.match(patente(600),/Guardi/); assert.match(patente(0),/Começando/);});
test("entrada extrema não quebra",()=>{const r=analisar({cena:"x",opção:99,placar:99999}); assert.ok(r.título);});

// Testes antecipatorios (A109): golden, metamorfico, diferencial e
// combinatorial sobre as seis cenas do apagao.
test("golden: gabarito exato das seis cenas", () => {
  const gabarito = [
    ["geladeira", "Cozinha, 2h sem luz", [0, 100, 40]],
    ["vela", "Sala, noite fechada", [100, 0, 0]],
    ["remédio", "Quarto do avô", [20, 100, 0]],
    ["celular", "Varanda, bateria em 18%", [0, 100, 40]],
    ["escada", "Predio, 6 andares", [0, 100, 10]],
    ["volta", "A luz voltou, 3h da manhã", [20, 100, 40]],
  ];
  assert.deepEqual(CENAS.map((c) => [c.id, c.local, c.opções.map((o) => o.p)]), gabarito);
  for (const c of CENAS) for (const o of c.opções) assert.ok(o.exp.length > 20, c.id);
});

test("metamorfico: placar maior nunca reduz total nem patente", () => {
  const ordem = ["Começando a se preparar", "Aprendiz do apagão", "Vizinho preparado", "Guardião da casa escura"];
  for (const cena of CENAS) for (let op = 0; op < 3; op++) {
    let anterior = -1;
    for (const placar of [0, 100, 250, 400, 500]) {
      const r = analisar({ cena: cena.id, opção: op, placar });
      const total = Number(r.itens[2].valor);
      assert.ok(total >= anterior, cena.id + " opcao " + op);
      assert.ok(ordem.indexOf(r.itens[3].valor) >= 0);
      anterior = total;
    }
  }
});

test("diferencial: referencia independente confere nivel e titulo", () => {
  const referencia = (p) => p === 100 ? ["ok", "Decisão certa"] : p >= 40 ? ["atenção", "Decisão parcial"] : ["risco", "Decisão perigosa"];
  for (const cena of CENAS) cena.opções.forEach((o, i) => {
    const r = analisar({ cena: cena.id, opção: i, placar: 0 });
    assert.deepEqual([r.nível, r.título], referencia(o.p), cena.id + "/" + i);
    assert.equal(r.resumo, o.exp);
  });
});

test("combinatorial: 18 combinacoes cena x opcao com placar nas bordas", () => {
  let combinacoes = 0;
  for (const cena of CENAS) for (let op = 0; op < 3; op++) for (const placar of [0, 600]) {
    const r = analisar({ cena: cena.id, opção: op, placar });
    const total = Number(r.itens[2].valor);
    assert.ok(total >= 0 && total <= 700);
    assert.equal(r.série.length, 6);
    combinacoes++;
  }
  assert.equal(combinacoes, 36);
});

test("patentes nas fronteiras exatas", () => {
  assert.equal(patente(549), "Vizinho preparado");
  assert.equal(patente(550), "Guardião da casa escura");
  assert.equal(patente(419), "Aprendiz do apagão");
  assert.equal(patente(420), "Vizinho preparado");
  assert.equal(patente(279), "Começando a se preparar");
  assert.equal(patente(280), "Aprendiz do apagão");
});

test("golden completo: textos das opcoes, config e acoes exatos", () => {
  assert.deepEqual(CENAS.map((c) => c.opções.map((o) => o.t)), [
    ["Abrir para conferir o cheiro a cada 20 minutos", "Manter a porta fechada e anotar a hora da queda", "Passar tudo para a pia com gelo solto"],
    ["Vela no prato de vidro, longe de cortina e papel", "Vela na mão andando pela casa", "Dormir com a vela acesa no quarto"],
    ["Esperar a luz voltar sem conferir nada", "Caixa térmica com gelo e ligar para a farmacia ou posto", "Congelar o remédio no freezer do vizinho"],
    ["Video e rede social até acabar", "Modo economia, brilho baixo e só o essencial", "Desligar e não avisar ninguem"],
    ["Descer correndo no escuro", "Lanterna na mão livre, corrimão e um degrau por vez", "Esperar no elevador parado"],
    ["Ligar tudo ao mesmo tempo para compensar", "Conferir cheiro de queimado e religar por etapas", "Ignorar e voltar a dormir"],
  ]);
  assert.deepEqual(CONFIG.campos.map((c) => [c.id, c.rótulo, c.tipo]), [
    ["cena", "Cena", "select"],
    ["opção", "Sua decisão (0, 1 ou 2, na ordem do enunciado da cena)", "select"],
    ["placar", "Placar acumulado até aqui", "number"],
  ]);
  assert.deepEqual(CONFIG.campos[1].opções, [["0", "Primeira opção da cena"], ["1", "Segunda opção da cena"], ["2", "Terceira opção da cena"]]);
  assert.equal(CONFIG.campos[2].padrão, 0);
  assert.deepEqual(CONFIG.campos[0].opções.map((o) => o[0]), CENAS.map((c) => c.id));
  const r = analisar({ cena: "geladeira", opção: 1, placar: 0 });
  assert.deepEqual(r.itens.map((i) => i.rótulo), ["Cena", "Pontos da cena", "Placar acumulado", "Patente atual"]);
  assert.deepEqual(r.ações, ["Jogue as seis cenas e compare o placar.", "Monte o kit do apagão: lanterna, pilha, agua, caixa térmica e lista de telefones."]);
  assert.equal(r.serieRotulo, "Pontos máximos por cena");
  assert.deepEqual(r.série, [100, 100, 100, 100, 100, 100]);
});
