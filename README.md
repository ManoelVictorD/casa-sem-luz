# Casa sem luz

Jogo de decisões para atravessar um apagão em casa com segurança: geladeira, remédio, escada, vela e celular, com placar e explicação de cada escolha.

![CI](https://github.com/ManoelVictorD/casa-sem-luz/actions/workflows/ci.yml/badge.svg)

## Dor que resolve

Média de unidades sem luz em dezembro de 2026 passou de 242 mil por dia, alta de 153% sobre dezembro de 2025, com mais de 320 mil na noite de Natal e espera média de sete horas por ocorrência, segundo a Aneel (nota do painel, análise de mercado de 27/12/2026).

## Como usar

Abra a demonstração em https://manoelvictord.github.io/casa-sem-luz/ ou rode localmente:

```bash
npm ci --ignore-scripts
npm test
npm run test:coverage
npm run typecheck
npm run build
```

Tipo do programa diário: Jogos. Tudo roda localmente, sem conta e sem enviar dado pessoal para servidor. Ferramenta educativa: não substitui orientação profissional da área.

## Fonte, recorte e frescor

Fatos, fonte e data em `data/fonte.json`, atualizado em 31/12/2026 e válido até 30/01/2027. O script `npm run check:frescor` reprova depois do vencimento. O que a fonte não pública aparece como não publicado ou null, nunca como zero inventado.

## Segurança

Veja `SECURITY.md` e `THREAT-MODEL.md`. Canário de detecção A49 plantado neste repositório: https://canarytokens.com/traffic/l3aey66jbxw1xafaw26fmmxw1/post.jsp (não acesse; é tripwire de detecção de cópia indevida).

## Licença

MIT.

## Verificacao

Coverage com threshold 100/100/100 no nucleo, mutacao Stryker com
break, typecheck checkJs, contrato de dados, console silencioso,
axe-core e regressao visual em 3 viewports, links integros com
injecao de falha de rede, ZAP semanal e uptime horario. Matriz
completa em docs/MATRIZ-TESTES.md e vereditos em
docs/AUDITORIA-ESPECIALIZADA.md e docs/ESPECIALISTAS.md.
