# Auditoria especializada do Casa sem luz

Passada de correcao da auditoria recorrente de 2026-12-31 sobre a
arvore resultante. Cada linha traz veredito e evidencia da disciplina;
defeito encontrado foi corrigido na mesma passada e re-verificado.

| Auditor | Veredito | Evidencia |
|---|---|---|
| AUD-01 Design e personalidade | PASSA | Identidade propria de apagao domestico: fundo roxo noite #171126, ambar de vela #ffb703, laranja #ff6b35, Georgia e layout palco em docs/DESIGN.md; tokens conferidos pelo design-lint e paleta da consultoria ausente |
| AUD-02 Layout visual | PASSA | Screenshots desktop 1440x900, tablet 768x1024 e mobile 390x844 olhados, baselines em tests/visual/, overflow horizontal zero e rubrica sem sobreposicao nem corte |
| AUD-03 UX e navegacao | PASSA | Percurso jogar cena exercitado nos 3 viewports: estados vazio, carregando com aria-busy, pronto e erro com recuperacao; foco visivel e botoes de 48px |
| AUD-04 Acessibilidade e performance | PASSA | Axe-core 0 violacoes critical/serious nos 3 viewports, forced-colors com cores de sistema, perf-budget gzip medido abaixo do teto de 120000 bytes |
| AUD-05 Front-end e codigo | PASSA | Console zero no fluxo completo, sem HTML montado com dado externo, typecheck tsc checkJs verde, coverage 100/100/100 e 20 testes verdes |
| AUD-06 Back-end, dados e seguranca | PASSA | Sem servidor: dados em data/fonte.json com contrato de dados executavel, validacao de placar 0 a 600, CSP restritiva, CodeQL e secret scan no CI |
| AUD-07 Full-stack e contratos | PASSA | Contrato interno tela-nucleo exercitado ponta a ponta no console-check e contrato de dados de data/fonte.json com teste de esquema e datas |
| AUD-08 Arsenal aplicado | PASSA | Referencia, decisao e evidencia em docs/ARSENAL-APLICADO.md e docs/ESPECIALISTAS.md: axe-core, Playwright, Stryker e pixelmatch aplicados com gate |
| AUD-09 Cetico independente | PASSA | Refutacao tentada e registrada: placar 9999 vira erro visivel, link quebrado reprova no auto-teste, mutante do Stryker morto pela suite, segunda verificacao do diff conferido |
