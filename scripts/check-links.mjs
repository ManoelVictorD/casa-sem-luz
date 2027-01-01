// Integridade de links da vitrine (baseline A174) do Casa sem luz:
// destino interno, ancora e imagem de README, docs e HTML conferidos
// por ferramenta executavel; URL externa com 404/410 definitivo apos
// novas tentativas reprova; externo fora do ar vira aviso explicito.
// URL de canario nunca e acessada, so reconhecida com registro.
// Uso: node scripts/check-links.mjs [--offline] [--self-test]
import { readFileSync, existsSync, readdirSync, statSync, mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname, resolve, extname } from "node:path";
import { tmpdir } from "node:os";

const IGNORAR = new Set([".git", "node_modules", "dist", "coverage", "reports", ".stryker-tmp"]);
const EXT = new Set([".md", ".markdown", ".html", ".htm"]);

function arquivos(raiz, saida = []) {
  for (const nome of readdirSync(raiz)) {
    if (IGNORAR.has(nome)) continue;
    const caminho = join(raiz, nome);
    if (statSync(caminho).isDirectory()) arquivos(caminho, saida);
    else if (EXT.has(extname(nome).toLowerCase())) saida.push(caminho);
  }
  return saida;
}

function extrair(texto) {
  const semCodigo = texto.replace(/```[\s\S]*?```|`[^`\n]*`/g, " ");
  const links = [];
  for (const m of semCodigo.matchAll(/!?\[[^\]]*\]\(\s*(<[^>]+>|[^\s)]+)/g)) links.push(m[1].replace(/^<|>$/g, ""));
  for (const m of semCodigo.matchAll(/(?:href|src)\s*=\s*["']([^"']+)["']/gi)) links.push(m[1]);
  for (const m of semCodigo.matchAll(/https?:\/\/[^\s)\]<>\"']+/g)) links.push(m[0].replace(/[.,;:*_]+$/, ""));
  return [...new Set(links)];
}

function slug(titulo) {
  return titulo.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/\s/g, "-");
}

function ancoras(caminho) {
  const texto = readFileSync(caminho, "utf8");
  const achadas = new Set();
  for (const m of texto.matchAll(/^#{1,6}\s+(.+?)\s*#*$/gm)) achadas.add(slug(m[1]));
  for (const m of texto.matchAll(/(?:id|name)\s*=\s*["']([^"']+)["']/gi)) achadas.add(m[1].toLowerCase());
  return achadas;
}

async function conferirExterno(url, tentativas) {
  let ultimo = "sem resposta";
  for (let i = 1; i <= tentativas; i++) {
    try {
      const resp = await fetch(url, { method: "HEAD", redirect: "follow",
        signal: AbortSignal.timeout(10000),
        headers: { "user-agent": "check-links/1.0 (integridade de links)" } });
      if (resp.status === 404 || resp.status === 410) {
        const get = await fetch(url, { method: "GET", redirect: "follow",
          signal: AbortSignal.timeout(10000),
          headers: { "user-agent": "check-links/1.0", range: "bytes=0-0" } });
        if (get.status === 404 || get.status === 410) return ["morto", "HTTP " + get.status];
        return ["ok", "HTTP " + get.status];
      }
      if (resp.status < 400) return ["ok", "HTTP " + resp.status];
      ultimo = "HTTP " + resp.status;
    } catch (erro) {
      ultimo = erro.name + ": " + erro.message;
    }
    if (i < tentativas) await new Promise((r) => setTimeout(r, Math.min(2 ** i, 8) * 1000));
  }
  return ["aviso", "sem confirmacao apos " + tentativas + " tentativas (" + ultimo + ")"];
}

export async function conferir(raiz, { offline = false, tentativas = 3 } = {}) {
  const erros = [], avisos = [], externosVistos = new Map();
  let total = 0, internos = 0, externos = 0, ignorados = 0;
  for (const arquivo of arquivos(raiz)) {
    const relativo = arquivo.slice(raiz.length + 1);
    for (const link of extrair(readFileSync(arquivo, "utf8"))) {
      total++;
      if (/^(mailto:|tel:|data:|javascript:|#!)/.test(link)) { ignorados++; continue; }
      let url;
      try { url = new URL(link, "https://interno.invalid/"); } catch { ignorados++; continue; }
      if (/^https?:$/.test(url.protocol) && url.hostname !== "interno.invalid") {
        externos++;
        if (url.hostname.includes("canarytokens")) {
          ignorados++;
          avisos.push(relativo + ": canario reconhecido e nunca acessado");
          continue;
        }
        if (["localhost", "127.0.0.1", "example.com", "example.org"].includes(url.hostname) ||
            url.hostname.endsWith(".invalid")) { ignorados++; continue; }
        if (offline) continue;
        if (!externosVistos.has(link)) externosVistos.set(link, await conferirExterno(link, tentativas));
        const [estado, detalhe] = externosVistos.get(link);
        if (estado === "morto") erros.push(relativo + ": link externo morto (" + detalhe + "): " + link);
        else if (estado === "aviso") avisos.push(relativo + ": externo " + detalhe + ": " + link);
        continue;
      }
      internos++;
      const caminhoBruto = decodeURIComponent(url.pathname.replace(/^\//, ""));
      let destino;
      if (!caminhoBruto) destino = arquivo;
      else if (link.startsWith("/")) destino = join(raiz, caminhoBruto);
      else destino = resolve(dirname(arquivo), caminhoBruto);
      if (!existsSync(destino)) {
        const candidatos = [destino + ".md", join(raiz, caminhoBruto), join(raiz, "public", caminhoBruto)];
        const achado = candidatos.find((c) => existsSync(c));
        if (achado) destino = achado;
        else { erros.push(relativo + ": destino interno inexistente: " + link); continue; }
      }
      if (url.hash && statSync(destino).isFile() && EXT.has(extname(destino).toLowerCase())) {
        const ancora = decodeURIComponent(url.hash.slice(1)).toLowerCase();
        if (ancora && !ancoras(destino).has(ancora))
          erros.push(relativo + ": ancora inexistente: " + link);
      }
    }
  }
  return { erros, avisos, total, internos, externos, ignorados };
}

async function autoTeste() {
  const raiz = mkdtempSync(join(tmpdir(), "check-links-fixture-"));
  mkdirSync(join(raiz, "docs"));
  writeFileSync(join(raiz, "docs/guia.md"), "# Guia\n\n## Instalacao\n\nTexto.\n");
  writeFileSync(join(raiz, "README.md"),
    "# Fixture\n\n[guia](docs/guia.md#instalacao)\n\n[quebrado](docs/nao-existe.md)\n\n" +
    "[ancora](docs/guia.md#secao-ausente)\n\n![imagem](assets/ausente.png)\n");
  const { erros } = await conferir(raiz, { offline: true });
  const esperado = ["nao-existe.md", "secao-ausente", "ausente.png"];
  const faltou = esperado.filter((e) => !erros.some((x) => x.includes(e)));
  if (faltou.length || erros.length !== 3) {
    console.error("AUTO-TESTE REPROVADO: nao detectado " + faltou.join(", ") + "; erros=" + erros.length);
    return 1;
  }
  console.log("AUTO-TESTE APROVADO: link quebrado, ancora quebrada e imagem ausente reprovados.");
  return 0;
}

if (import.meta.url === "file://" + process.argv[1]) {
  if (process.argv.includes("--self-test")) process.exit(await autoTeste());
  const offline = process.argv.includes("--offline");
  const r = await conferir(resolve("."), { offline, tentativas: 3 });
  for (const a of r.avisos) console.log("AVISO: " + a);
  for (const e of r.erros) console.log("ERRO: " + e);
  console.log("Links conferidos: " + r.total + " no total, " + r.internos + " internos, " +
    r.externos + " externos, " + r.ignorados + " ignorados com registro; " +
    r.erros.length + " erro(s), " + r.avisos.length + " aviso(s).");
  if (r.erros.length) { console.log("REPROVADO: corrija o link morto na mesma passada."); process.exit(1); }
  console.log("APROVADO: nenhum link interno morto e nenhum externo definitivamente ausente.");
}
