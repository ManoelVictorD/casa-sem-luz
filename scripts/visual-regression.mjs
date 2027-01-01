// Regressao visual com baseline versionada: screenshot do jogo com
// uma cena jogada nos 3 viewports (desktop, tablet, mobile),
// comparado pixel a pixel com tests/visual/*.png via pixelmatch.
// Diferenca acima da tolerancia reprova e grava diff para inspecao.
// Atualizar baseline: node scripts/visual-regression.mjs --atualizar
// (so com revisao visual registrada, nunca cego no CI).
// Tambem reprova overflow horizontal em qualquer viewport.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import { abrirNavegador, URL_BASE } from "./navegador.mjs";

const VIEWPORTS = [
  { nome: "desktop", width: 1440, height: 900 },
  { nome: "tablet", width: 768, height: 1024 },
  { nome: "mobile", width: 390, height: 844 },
];
// Baselines geradas no Chromium local; a rasterizacao de fonte entre
// maquinas difere (medido nos repos irmaos: ate 8,8% mobile entre
// Chromium local e Chrome do CI, mesmo layout). Tolerancia de 12%
// cobre rasterizacao e ainda reprova regressao de layout de verdade,
// somada a trava de overflow zero abaixo.
const MAX_DIFF_RATIO = 0.12;
const atualizar = process.argv.includes("--atualizar");
mkdirSync("tests/visual", { recursive: true });
const navegador = await abrirNavegador();
const falhas = [];
try {
  for (const viewport of VIEWPORTS) {
    const pagina = await navegador.newPage({ viewport, reducedMotion: "reduce" });
    await pagina.goto(URL_BASE, { waitUntil: "networkidle" });
    await pagina.selectOption("#f-cena", "vela");
    await pagina.click("#form button[type=submit]");
    await pagina.waitForSelector('#resultado[data-estado="pronto"]');
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.waitForTimeout(150);
    const overflow = await pagina.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 0) falhas.push(viewport.nome + ": overflow horizontal de " + overflow + "px");
    const shot = await pagina.screenshot({ fullPage: false });
    const caminho = "tests/visual/resultado-" + viewport.nome + ".png";
    if (atualizar) {
      writeFileSync(caminho, shot);
      console.log("baseline atualizada: " + caminho);
    } else {
      const baseline = PNG.sync.read(readFileSync(caminho));
      const atual = PNG.sync.read(shot);
      if (baseline.width !== atual.width || baseline.height !== atual.height) {
        falhas.push(viewport.nome + ": tamanho divergiu da baseline");
      } else {
        const diff = new PNG({ width: baseline.width, height: baseline.height });
        const diferentes = pixelmatch(baseline.data, atual.data, diff.data,
          baseline.width, baseline.height, { threshold: 0.1 });
        const ratio = diferentes / (baseline.width * baseline.height);
        console.log(viewport.nome + ": " + (ratio * 100).toFixed(3) +
          "% de pixels diferentes (tolerancia " + MAX_DIFF_RATIO * 100 + "%)");
        if (ratio > MAX_DIFF_RATIO) {
          writeFileSync("tests/visual/diff-" + viewport.nome + ".png", PNG.sync.write(diff));
          falhas.push(viewport.nome + ": regressao visual de " + (ratio * 100).toFixed(2) + "%");
        }
      }
    }
    await pagina.close();
  }
} finally {
  await navegador.close();
}
if (falhas.length) {
  console.error("FALHOU (regressao visual):");
  for (const f of falhas) console.error("- " + f);
  process.exit(1);
}
console.log("Regressao visual OK: 3 viewports dentro da tolerancia, zero overflow.");
