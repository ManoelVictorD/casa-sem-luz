# Operacao do Casa sem luz

Guia de quem mantem o jogo publicado. O jogo roda inteiro no
aparelho de quem joga: nao existe servidor nosso guardando placar,
historico ou qualquer dado. Incidente aqui e pagina fora do ar,
conteudo vencido ou gate de qualidade vermelho, nunca banco caido.

## Subir uma correcao do jogo

1. Ajuste a regra em `src/core.js` ou a tela em `src/app.js`, nunca
   direto no `dist/` gerado.
2. Rode `npm test`, `npm run typecheck` e `npm run build` na raiz.
3. Sirva o build com `npm run serve` e jogue as seis cenas em
   http://127.0.0.1:4173/ conferindo vazio, carregando, pronto e erro.
4. O merge na branch principal dispara `.github/workflows/pages.yml`,
   que publica o `dist/` no GitHub Pages incluindo
   `.well-known/security.txt`.

## Sinais de saude da pagina

O workflow `uptime.yml` visita a pagina de hora em hora, confere
HTTP 200, o titulo do jogo, a referencia a `src/app.js` e o
`security.txt` ao vivo. Saude tambem e numero certo: o placar maximo
e 600, cada cena tem exatamente uma opcao de 100 pontos e o dado de
contexto em `data/fonte.json` vence em 30/01/2027. O gate de frescor
`npm run check:frescor` reprova depois do vencimento.

## Diagnostico quando algo falha

- Pagina antiga apos deploy: confira a execucao de `pages.yml` e
  recarregue sem cache; o artefato precisa de include-hidden-files
  para o security.txt nao sumir.
- Gate visual vermelho: baixe o artefato diff-visual do CI e compare
  com `tests/visual/`; baseline so muda com revisao visual registrada
  via `node scripts/visual-regression.mjs --atualizar`.
- Console com mensagem: rode `npm run gate-visual` com o build
  servido; qualquer mensagem reprova e aponta o fluxo quebrado.
- Dado vencido: atualize `data/fonte.json`, rode
  `npm run contrato-dados` e registre fonte e data novas.

## Rollback de uma publicacao ruim

Reverta o commit na branch principal e deixe o `pages.yml` publicar
a versao anterior; nao edite o artefato publicado na mao. Se o
problema for so o texto de uma cena, a reversao do arquivo
`src/core.js` basta, porque o placar e derivado das opcoes. Depois
do rollback, confirme uptime verde e jogue uma cena ate o estado
pronto antes de declarar resolvido.

## Escalacao e contatos

Mantenedor unico: Manoel Victor Duarte, relato privado pelo
Private Vulnerability Reporting do GitHub conforme `SECURITY.md`.
Issue de alerta do uptime e o canal de incidente de disponibilidade;
fechar a issue so depois do proximo check horario verde. Prazo de
resposta de seguranca declarado: 7 dias.
