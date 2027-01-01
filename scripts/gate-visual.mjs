// Gate visual completo: console silencioso, axe e regressao visual
// juntos e reprovando. Pressupoe o build servido em APP_URL.
import { spawnSync } from "node:child_process";
const etapas = [
  ["console silencioso", "scripts/console-check.mjs"],
  ["axe", "scripts/axe-check.mjs"],
  ["regressao visual 3 viewports", "scripts/visual-regression.mjs"],
];
for (const [nome, script] of etapas) {
  console.log("\n=== gate visual: " + nome + " ===");
  const r = spawnSync(process.execPath, [script], { stdio: "inherit" });
  if (r.status !== 0) {
    console.error("Gate visual REPROVADO em: " + nome);
    process.exit(r.status ?? 1);
  }
}
console.log("\nGate visual completo OK (console, axe e visual).");
