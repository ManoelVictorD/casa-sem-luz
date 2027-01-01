import { CONFIG, analisar } from "./core.js";

/** @param {string} s @returns {HTMLElement} */
const $ = (s) => /** @type {HTMLElement} */ (document.querySelector(s));
const form = /** @type {HTMLFormElement} */ ($("#form"));
const resultado = $("#resultado");
const estado = $("#estado");

/** @param {{id:string,rótulo:string,tipo:string,opções?:string[][],padrão?:number}} c */
function campo(c) {
  const wrap = document.createElement("div");
  const lab = document.createElement("label");
  lab.htmlFor = "f-" + c.id;
  lab.textContent = c.rótulo;
  wrap.append(lab);
  let el;
  if (c.tipo === "select") {
    el = document.createElement("select");
    for (const [v, t] of c.opções || []) {
      const o = document.createElement("option");
      o.value = v;
      o.textContent = t;
      el.append(o);
    }
  } else {
    el = document.createElement("input");
    el.type = c.tipo;
    if (c.padrão !== undefined) el.value = String(c.padrão);
    el.min = "0";
    el.max = "600";
    el.step = "1";
  }
  el.id = "f-" + c.id;
  el.name = c.id;
  wrap.append(el);
  return wrap;
}
form.replaceChildren(); // formulario pre-renderizado no HTML (CLS): substitui por identico, sem salto
for (const c of CONFIG.campos) form.append(campo(c));
const btn = document.createElement("button");
btn.type = "submit";
btn.textContent = "Analisar agora";
form.append(btn);

/** @type {ReturnType<typeof analisar>|null} */
let último = null;

function tituloEParagrafo(titulo, texto, classe) {
  resultado.replaceChildren();
  const h = document.createElement("h2");
  h.textContent = titulo;
  const p = document.createElement("p");
  if (classe) p.className = classe;
  p.textContent = texto;
  resultado.append(h, p);
}

/** Estado vazio: nenhuma cena jogada ainda nesta visita. */
function mostrarVazio(mensagem) {
  último = null;
  resultado.className = "card";
  resultado.dataset.estado = "vazio";
  resultado.removeAttribute("aria-busy");
  tituloEParagrafo("Resultado", mensagem, "estado-vazio");
}

/** Estado carregando: a cena está sendo conferida. */
function mostrarCarregando() {
  resultado.dataset.estado = "carregando";
  resultado.setAttribute("aria-busy", "true");
  tituloEParagrafo("Resultado", "Carregando a cena e conferindo a decisão...", "");
  estado.textContent = "Carregando...";
}

/** Estado erro: entrada fora do recorte do jogo, com recuperação. */
function mostrarErro(mensagem) {
  último = null;
  resultado.className = "card nível-risco";
  resultado.dataset.estado = "erro";
  resultado.removeAttribute("aria-busy");
  tituloEParagrafo("Confira os campos", mensagem, "");
  estado.textContent = "Erro: " + mensagem;
}

/** @param {ReturnType<typeof analisar>} r */
function mostrar(r) {
  último = r;
  resultado.className = "card nível-" + r.nível;
  resultado.dataset.estado = "pronto";
  resultado.removeAttribute("aria-busy");
  resultado.replaceChildren();
  const h = document.createElement("h2");
  h.textContent = r.título;
  const p = document.createElement("p");
  p.textContent = r.resumo;
  resultado.append(h, p);
  const tab = document.createElement("table");
  for (const i of r.itens) {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.textContent = i.rótulo;
    const td = document.createElement("td");
    td.textContent = i.valor;
    tr.append(th, td);
    tab.append(tr);
  }
  resultado.append(tab);
  const ul = document.createElement("ul");
  for (const a of r.ações) {
    const li = document.createElement("li");
    li.textContent = a;
    ul.append(li);
  }
  resultado.append(ul);
  if (r.série && r.série.length) {
    const cap = document.createElement("p");
    cap.textContent = r.serieRotulo || "Série";
    resultado.append(cap);
    const max = Math.max(...r.série.map((x) => Math.abs(x)), 1);
    const div = document.createElement("div");
    div.className = "barras";
    div.setAttribute("role", "img");
    div.setAttribute("aria-label", (r.serieRotulo || "Série") + ": " + r.série.join(", "));
    for (const v of r.série) {
      const b = document.createElement("div");
      b.className = "barra";
      b.style.height = Math.max(4, (Math.abs(v) / max) * 120) + "px";
      const s = document.createElement("span");
      s.textContent = String(Math.round(v * 10) / 10);
      b.append(s);
      div.append(b);
    }
    resultado.append(div);
  }
  estado.textContent = "Análise concluída: " + r.título;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const v = {};
  for (const c of CONFIG.campos) {
    const el = /** @type {HTMLInputElement|HTMLSelectElement} */ (document.getElementById("f-" + c.id));
    v[c.id] = c.tipo === "number" ? Number(el.value) : el.value;
  }
  if (!Number.isFinite(v.placar) || v.placar < 0 || v.placar > 600) {
    mostrarErro("O placar acumulado precisa ser um número entre 0 e 600, que é o máximo das seis cenas. Corrija o campo e analise de novo.");
    return;
  }
  mostrarCarregando();
  setTimeout(() => {
    try {
      mostrar(analisar(v));
      const hist = JSON.parse(localStorage.getItem("histórico") || "[]");
      hist.unshift({ quando: new Date().toISOString(), título: último.título });
      localStorage.setItem("histórico", JSON.stringify(hist.slice(0, 20)));
    } catch (err) {
      mostrarErro("Não foi possível analisar esta cena. Confira os campos e tente de novo.");
    }
  }, 150);
});

$("#exportar").addEventListener("click", () => {
  if (!último) {
    estado.textContent = "Nenhum resultado para exportar ainda: jogue uma cena primeiro.";
    return;
  }
  const blob = new Blob([JSON.stringify(último, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "resultado.json";
  a.click();
  URL.revokeObjectURL(a.href);
});

$("#limpar").addEventListener("click", () => {
  localStorage.removeItem("histórico");
  mostrarVazio("Histórico local apagado. Nenhuma cena jogada ainda nesta visita.");
  estado.textContent = "Histórico local apagado.";
});
