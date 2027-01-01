// Falha se o relatorio JSON do ZAP baseline tiver alerta HIGH.
import { readFileSync } from "node:fs";
const caminho = process.argv[2] ?? "report_json.json";
const relatorio = JSON.parse(readFileSync(caminho, "utf8"));
const altos = [];
for (const site of relatorio.site ?? [])
  for (const alerta of site.alerts ?? [])
    if (String(alerta.riskcode) === "3" || /high/i.test(alerta.riskdesc ?? ""))
      altos.push(alerta.name + " (" + (alerta.riskdesc ?? alerta.riskcode) + ")");
if (altos.length) {
  console.error("ZAP REPROVADO: " + altos.length + " alerta(s) HIGH: " + altos.join("; "));
  process.exit(1);
}
console.log("ZAP OK: nenhum alerta HIGH no relatorio baseline.");
