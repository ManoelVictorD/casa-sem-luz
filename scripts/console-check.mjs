// Console totalmente silencioso (baseline A39) no fluxo do jogo:
// abrir, ver o estado vazio, jogar uma cena (carregando e pronto),
// forcar o estado erro com placar fora do recorte e limpar.
// Qualquer mensagem de console, pageerror ou requisicao falha reprova.
import { abrirNavegador, URL_BASE } from "./navegador.mjs";

const url = process.argv[2] ?? URL_BASE;
const mensagens = [];
const navegador = await abrirNavegador();
try {
  const pagina = await navegador.newPage({ viewport: { width: 1280, height: 900 } });
  pagina.on("console", (msg) => mensagens.push("console." + msg.type() + ": " + msg.text()));
  pagina.on("pageerror", (erro) => mensagens.push("pageerror: " + erro.message));
  pagina.on("requestfailed", (req) => mensagens.push("requestfailed: " + req.url()));
  pagina.on("response", (res) => {
    if (res.status() >= 400) mensagens.push("HTTP " + res.status() + ": " + res.url());
  });
  await pagina.goto(url, { waitUntil: "networkidle" });
  const vazio = await pagina.getAttribute("#resultado", "data-estado");
  if (vazio !== "vazio") mensagens.push("estado inicial esperado vazio, veio " + vazio);
  await pagina.selectOption("#f-cena", "vela");
  await pagina.selectOption("#f-opção", "0");
  await pagina.click("#form button[type=submit]");
  const carregando = await pagina.getAttribute("#resultado", "data-estado");
  if (carregando !== "carregando") mensagens.push("estado apos enviar esperado carregando, veio " + carregando);
  await pagina.waitForSelector('#resultado[data-estado="pronto"]');
  const titulo = await pagina.textContent("#resultado h2");
  if (!titulo || !titulo.includes("certa")) mensagens.push("titulo inesperado: " + titulo);
  await pagina.fill("#f-placar", "9999");
  await pagina.click("#form button[type=submit]");
  await pagina.waitForSelector('#resultado[data-estado="erro"]');
  await pagina.click("#limpar");
  const depois = await pagina.getAttribute("#resultado", "data-estado");
  if (depois !== "vazio") mensagens.push("apos limpar esperado vazio, veio " + depois);
} finally {
  await navegador.close();
}
if (mensagens.length) {
  console.error("FALHOU (console silencioso): " + mensagens.length + " problema(s):");
  for (const m of mensagens) console.error("- " + m);
  process.exit(1);
}
console.log("Console silencioso OK: 0 mensagens; estados vazio, carregando, pronto e erro exercitados.");
