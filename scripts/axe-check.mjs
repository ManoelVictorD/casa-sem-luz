// Acessibilidade com axe-core no Chromium real: tela inicial (vazio)
// e resultado de uma cena jogada, nos 3 viewports. Reprova com
// violacao critical/serious; nenhuma regra desligada.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { abrirNavegador, URL_BASE } from "./navegador.mjs";

const require = createRequire(import.meta.url);
const fonteAxe = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const VIEWPORTS = [
  { nome: "desktop", width: 1440, height: 900 },
  { nome: "tablet", width: 768, height: 1024 },
  { nome: "mobile", width: 390, height: 844 },
];
const navegador = await abrirNavegador();
const graves = [];
try {
  for (const viewport of VIEWPORTS) {
    for (const rotulo of ["inicial", "resultado"]) {
      const contexto = await navegador.newContext({ viewport, bypassCSP: true });
      const pagina = await contexto.newPage();
      await pagina.goto(URL_BASE, { waitUntil: "networkidle" });
      if (rotulo === "resultado") {
        await pagina.selectOption("#f-cena", "geladeira");
        await pagina.click("#form button[type=submit]");
        await pagina.waitForSelector('#resultado[data-estado="pronto"]');
      }
      await pagina.addScriptTag({ content: fonteAxe });
      const resultado = await pagina.evaluate(async () =>
        window.axe.run(document, { resultTypes: ["violations"] }));
      for (const v of resultado.violations)
        if (["critical", "serious"].includes(v.impact))
          graves.push(viewport.nome + "/" + rotulo + ": " + v.id + " (" + v.impact + ") " + v.help);
      await contexto.close();
    }
  }
} finally {
  await navegador.close();
}
if (graves.length) {
  console.error("FALHOU (axe): " + graves.length + " violacao(oes) critical/serious:");
  for (const g of graves) console.error("- " + g);
  process.exit(1);
}
console.log("Axe OK: 0 violacoes critical/serious nos 3 viewports (inicial e resultado).");
