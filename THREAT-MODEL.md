# Modelo de ameaças de casa-sem-luz

## Ativos
Código, dados versionados em `data/` e a confiança de quem usa a demonstração.

## Ameaças e controles
- Entrada hostil nos campos: núcleo valida, limita tamanho e nunca monta HTML com dado externo.
- Cópia indevida do repositório: canário A49 https://canarytokens.com/traffic/l3aey66jbxw1xafaw26fmmxw1/post.jsp plantado aqui e no README, nunca acessado pela equipe.
- Segredo vazado: secret scanning, push protection e gitleaks no CI.
- Dependência comprometida: zero dependência de runtime, Actions fixadas por SHA, Dependabot semanal.
- Dado vencido apresentado como atual: frescor com validade e workflow que reprova ao vencer.
- Cybersecurity do produto: CSP restrita, sem coleta, sem conta, sem rede com dado do usuário.

## Fora do recorte
Bancada física, integração com sistema oficial e aconselhamento profissional ficam fora, declarados no README.

## Cobertura por catalogo (A57-A64)

- A57 catalogo de ameacas: jogo estatico local, sem backend, login ou
  pagamento. Ameacas aplicaveis acima; servidor/API/banco sao N/A por
  superficie inexistente.
- A58 entrada hostil: cena, opcao e placar validados no nucleo e na
  tela; placar fora de 0 a 600 vira estado erro com recuperacao.
- A59 injecao e XSS: tela monta DOM so com textContent, CSP restritiva
  via meta, lint reprova HTML montado com dado externo.
- A60 segredo e credencial: gitleaks, TruffleHog verificado, secret
  scanning e push protection; nenhum segredo no jogo.
- A61 dependencia e supply chain: zero dependencia de runtime;
  devDependencies pinadas com lockfile, npm audit, Socket Firewall,
  SBOM CycloneDX, Dependabot com cooldown e actions.lock.
- A62 dado vencido: data/fonte.json com contrato de dados executavel,
  frescor com validade e workflow agendado que reprova ao vencer.
- A63 privacidade e LGPD: historico so no localStorage do aparelho,
  sem coleta, sem rede com dado de quem joga, exportacao local em JSON.
- A64 copia e abuso: canario A49 plantado, CODEOWNERS A70, ZAP semanal
  contra o site ao vivo e uptime horario com issue de alerta.

## Matriz de testes A65

Camadas exercitadas e evidencia em docs/MATRIZ-TESTES.md: unidade,
golden, metamorfico, diferencial, combinatorial, fuzz de 3000
entradas, contrato de dados, coverage com threshold, mutacao Stryker
com break, typecheck checkJs, console silencioso, axe, regressao
visual em 3 viewports, links integros, injecao de falha de rede,
performance budget e CI completo. Hardware fisico e carga de servidor
proprio: N/A por superficie inexistente, jogo estatico local.
