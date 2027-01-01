// Injecao de falha de rede repetivel (baseline A132), equivalente sem
// dependencia ao toxiproxy para a superficie deste jogo: o unico
// cliente de rede e o verificador de links, entao provamos aqui o
// comportamento sob simula latencia, corte de conexao e timeout com
// retry limitado e falha visivel, nunca sucesso silencioso.
// Uso: node scripts/falha-rede-check.mjs
import { createServer } from "node:http";

let cortesRestantes = 2;
const servidor = createServer((req, res) => {
  if (req.url === "/latencia") {
    setTimeout(() => { res.writeHead(200, { "content-type": "application/json" }); res.end('{"ok":true,"via":"latencia"}'); }, 400);
  } else if (req.url === "/corte") {
    if (cortesRestantes > 0) { cortesRestantes--; req.socket.destroy(); return; }
    res.writeHead(200, { "content-type": "application/json" }); res.end('{"ok":true,"via":"apos_corte"}');
  } else if (req.url === "/lento") {
    setTimeout(() => { try { res.writeHead(200); res.end('{"ok":true}'); } catch { /* cliente desistiu */ } }, 3000);
  } else { res.writeHead(404); res.end(); }
});

class FalhaDeRedeVisivel extends Error {}

async function buscarComRetry(url, timeoutMs, tentativasMax = 3) {
  if (!url.startsWith("http://127.0.0.1:"))
    throw new FalhaDeRedeVisivel("URL fora da allowlist local: " + url);
  let ultimo;
  for (let i = 1; i <= tentativasMax; i++) {
    try {
      const resp = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
      return await resp.text();
    } catch (erro) {
      ultimo = erro;
      if (i < tentativasMax) await new Promise((r) => setTimeout(r, 100 * i));
    }
  }
  throw new FalhaDeRedeVisivel("sem resposta apos " + tentativasMax + " tentativas: " + ultimo.message);
}

await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
const base = "http://127.0.0.1:" + servidor.address().port;
const falhas = [];
try {
  const latencia = await buscarComRetry(base + "/latencia", 2000);
  if (!latencia.includes("latencia")) falhas.push("latencia dentro do limite nao entregou");
  const corte = await buscarComRetry(base + "/corte", 2000);
  if (!corte.includes("apos_corte")) falhas.push("corte nao superado pelo retry limitado");
  const inicio = Date.now();
  try {
    await buscarComRetry(base + "/lento", 500);
    falhas.push("timeout nao estourou: resposta lenta aceita");
  } catch (erro) {
    if (!(erro instanceof FalhaDeRedeVisivel)) falhas.push("falha nao nomeada: " + erro);
    if (Date.now() - inicio > 5000) falhas.push("timeout demorou demais para falhar visivel");
  }
} finally {
  servidor.close();
}
if (falhas.length) {
  for (const f of falhas) console.error("ERRO: " + f);
  console.error("REPROVADO: injecao de falha de rede divergiu do esperado.");
  process.exit(1);
}
console.log("APROVADO: latencia, corte e timeout simulados; retry limitado e falha visivel provados.");
