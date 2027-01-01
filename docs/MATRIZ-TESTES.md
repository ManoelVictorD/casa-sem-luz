# Matriz de testes A65: Casa sem luz

| Camada | Evidencia executavel |
|---|---|
| Unidade do nucleo | `npm test`, 20 testes em tests/ |
| Golden, metamorfico, diferencial, combinatorial | tests/core.test.mjs, gabarito das 6 cenas, monotonicidade do placar, referencia independente, 36 combinacoes |
| Contrato de dados | `npm run contrato-dados` e tests/contrato-dados.test.mjs sobre data/fonte.json |
| Estados de UI | tests/estados-ui.test.mjs e console-check com navegador: vazio, carregando, pronto, erro |
| Coverage com threshold | `npm run test:coverage`, linhas 100, branches 100, funcoes 100 em src/core.js |
| Mutacao | `npm run test:mutation`, Stryker sobre src/core.js com break em stryker.conf.json |
| Typecheck | `npm run typecheck`, tsc checkJs sobre src/ |
| Fuzz | `npm run fuzz`, 3000 entradas hostis deterministicas |
| Lint e design | `npm run lint`, `npm run design-lint`, tokens e proibicoes |
| Console, axe, visual | `npm run gate-visual`: console silencioso, axe-core 0 critical/serious, regressao visual desktop/tablet/mobile com baseline |
| Links e falha de rede | scripts/check-links.mjs com auto-teste de fixture e scripts/falha-rede-check.mjs com latencia, corte e timeout |
| Frescor e performance | `npm run check:frescor`, `npm run perf-budget` com teto gzip |
| Seguranca CI | CodeQL, gitleaks, TruffleHog, npm audit, Socket, SBOM, Scorecard, ZAP semanal, uptime horario |
| Hardware fisico, carga de servidor | N/A por superficie inexistente: jogo estatico local, sem servidor proprio |
