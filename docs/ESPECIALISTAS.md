# Especialistas por disciplina: Casa sem luz

Referencia, decisao e evidencia por departamento, conferidos na
correcao da auditoria de 2026-12-31. Departamento sem superficie e
N/A justificado, nunca pulado.

| ID | Departamento | Veredito | Referencia, decisao e evidencia |
|---|---|---|---|
| ESP-01 | Produto e requisitos | PASSA | Dor de dezembro de 2026 com fonte Aneel em data/fonte.json; jogo de 6 cenas com placar e explicacao |
| ESP-02 | Arquitetura de software | PASSA | Nucleo puro src/core.js testavel sem navegador, tela em src/app.js so coleta e mostra |
| ESP-03 | UX e design system | PASSA | Tokens em src/styles.css, estados vazio/carregando/pronto/erro, identidade propria em docs/DESIGN.md |
| ESP-04 | Front-end | PASSA | Typecheck checkJs, console silencioso, sem HTML montado com dado externo, coverage do nucleo 100/100/100 |
| ESP-05 | Back-end e API | N/A | Sem servidor, API ou banco: superficie inexistente; validacao local cobre o aplicavel |
| ESP-06 | Dados e BI | PASSA | Contrato de dados executavel e frescor com validade em data/fonte.json |
| ESP-07 | Mobile | PASSA | Responsivo 390px sem overflow, manifest PWA, toque de 48px |
| ESP-08 | Desktop | N/A | Sem aplicativo desktop empacotado: superficie inexistente |
| ESP-09 | IoT e embarcado | N/A | Sem firmware ou hardware: superficie inexistente |
| ESP-10 | Cloud, DevOps e SRE | PASSA | Pages com security.txt publicado, uptime horario, ZAP semanal, custo zero |
| ESP-11 | Seguranca ofensiva | PASSA | Fuzz de 3000 entradas, placar hostil vira erro, ZAP baseline com fail_action true |
| ESP-12 | Seguranca defensiva e AppSec | PASSA | CSP restritiva, actions pinadas por SHA com actions.lock, canario A49, CODEOWNERS A70 |
| ESP-13 | Privacidade, LGPD e governanca de IA | PASSA | Historico so no aparelho, zero coleta, exportacao local; sem IA propria |
| ESP-14 | QA e testes | PASSA | Matriz A65 em docs/MATRIZ-TESTES.md: golden, metamorfico, diferencial, mutacao, axe, visual |
| ESP-15 | Performance | PASSA | Perf-budget gzip com teto declarado e medido no CI |
| ESP-16 | Acessibilidade | PASSA | Axe 0 critical/serious, forced-colors, foco visivel, rotulos e aria-live |
| ESP-17 | Codigo limpo e higiene | PASSA | Lint, typecheck, pre-commit gitleaks, sem monolito de UI |
| ESP-18 | Documentacao e DX | PASSA | README, DESIGN, METODOLOGIA, matriz, auditoria especializada e runbook |
| ESP-19 | Release e supply chain | PASSA | Lockfile npm, SBOM CycloneDX, Socket Firewall, Dependabot com cooldown de 7 dias |
| ESP-20 | Observabilidade e incidente | PASSA | Uptime com issue de alerta, canario A49, docs/RUNBOOK.md e INCIDENT-RESPONSE.md |
| ESP-21 | Dados, ML e IA | N/A | Sem modelo ou ML proprio: superficie inexistente; regra deterministica auditavel |
