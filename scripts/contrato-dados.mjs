// Contrato de dados (data contract) de data/fonte.json: esquema,
// tipos e coerencia de datas conferidos por maquina. Campo fora do
// contrato reprova aqui, antes de virar texto errado na tela do jogo.
import { readFileSync } from "node:fs";

export function validarFonte(fonte) {
  const erros = [];
  const texto = (campo) => {
    if (typeof fonte[campo] !== "string" || !fonte[campo].trim())
      erros.push(campo + " precisa ser texto nao vazio");
  };
  for (const campo of ["projeto", "tipo", "dor", "recorte"]) texto(campo);
  if (fonte.projeto !== "casa-sem-luz") erros.push("projeto precisa ser casa-sem-luz");
  const data = (campo) => {
    const valor = fonte[campo];
    if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor) ||
        Number.isNaN(Date.parse(valor + "T00:00:00Z"))) {
      erros.push(campo + " precisa ser data ISO valida (AAAA-MM-DD)");
      return null;
    }
    return valor;
  };
  const atualizado = data("atualizado_em");
  const valido = data("valido_ate");
  if (atualizado && valido && valido <= atualizado)
    erros.push("valido_ate precisa ser posterior a atualizado_em");
  if (!Number.isInteger(fonte.linha_panel) || fonte.linha_panel <= 0)
    erros.push("linha_panel precisa ser inteiro positivo");
  const permitidos = new Set(["projeto", "tipo", "dor", "atualizado_em",
    "valido_ate", "recorte", "linha_panel"]);
  for (const campo of Object.keys(fonte))
    if (!permitidos.has(campo)) erros.push("campo fora do contrato: " + campo);
  return erros;
}

if (import.meta.url === "file://" + process.argv[1]) {
  const fonte = JSON.parse(readFileSync("data/fonte.json", "utf8"));
  const erros = validarFonte(fonte);
  if (erros.length) {
    console.error("Contrato de dados REPROVADO:\n- " + erros.join("\n- "));
    process.exit(1);
  }
  console.log("Contrato de dados OK: data/fonte.json dentro do esquema, datas coerentes.");
}
