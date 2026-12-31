# Arsenal aplicado em casa-sem-luz

Cadeia referência, decisão e evidência (A105 e reforço do Manoel em 31/12/2026 10:14). Arsenal é para aplicar, não para colecionar.

## godotengine/godot (arsenal, Jogos)
- Decisão sustentada: cena curta com decisão e retorno imediato, sem motor pesado para jogo de decisão.
- Evidência no produto: src/core.js CENAS com 6 cenas e explicação por opção; testes provam uma opção de 100 por cena.

## dylantarre/animation-principles (A108, 31/12)
- Decisão sustentada: movimento projetado por princípio, não por efeito: barras e retorno sem animação decorativa.
- Evidência no produto: src/styles.css respeita prefers-reduced-motion; série de pontos em barras simples.

## microsoft/playwright (arsenal, Testes)
- Decisão sustentada: teste como usuário além do unitário.
- Evidência no produto: suíte do núcleo mais gates de lint, links e performance no CI; ressalva: E2E de navegador não rodado localmente nesta passada.
