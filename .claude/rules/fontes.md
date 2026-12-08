---
paths:
  - "astro.config.mjs"
  - "src/assets/fonts/**"
  - "src/styles/global.css"
  - "src/layouts/**"
  - "src/components/**/*.{astro,svelte}"
  - "src/pages/**/*.astro"
  - "src/lib/og-route.ts"
  - "tests/e2e/font*.spec.ts"
  - "tests/e2e/katex-metric.ts"
  - "tests/e2e/quality.spec.ts"
  - "src/styles/katex-metric.css"
  - "scripts/measure-katex-fonts.mjs"
---

# Fontes

As famílias e os pesos estão na BRAND §5; os tetos, na SPEC §9. Aqui, como estão montados.

## Arquivos e nomes

- Fonts API do Astro, `fontProviders.local()` com os arquivos de `src/assets/fonts/` (os bytes do Fontsource; nome pelo hash do conteúdo). Sem pacote `@fontsource`, sem provedor remoto (o nome viria da URL, e o `cache.spec.ts` reprova) e sem Google Fonts.
- Componente e página usam os tokens `--font-display`, `--font-sans` e `--font-mono`. A Plex Sans entra no texto e a Plex Mono no código pela troca de `--font-sans` e `--font-mono`.
- As variáveis de família (`--font-plex-condensed`, `--font-plex-sans`, `--font-plex-mono`) só aparecem no `astro.config.mjs`, no `BaseLayout.astro`, no `@theme inline` do `global.css` e nos testes E2E, que leem a família pela variável.
- As da imagem OG (`--font-og-display`, `--font-og-mono`, só `ttf`, sem `<Font>`) só aparecem no `astro.config.mjs` e em `src/lib/og-route.ts`, que as rotas `og.png.ts` dos dois idiomas chamam.
- O Astro põe um sufixo de hash no nome da família: use o token ou a variável do `cssVariable`, nunca o nome escrito à mão.

## Custo

- Face nova numa página prova o custo pela guarda de `tests/e2e/font-budget.spec.ts`; o LCP do Lighthouse não muda com fonte. Mudar a lista ou os tetos dessa guarda é decisão de escopo.
- Face nova do KaTeX: antes, meça o tempo até a math com o `scripts/measure-katex-fonts.mjs` (comando no `.claude/CLAUDE.md`; a carga simulada está no script). As faces do KaTeX têm `font-display: block`, e a fórmula fica invisível até o último `.woff2` chegar. Nessa carga, toda página com fórmula já mostra a math depois de 2000 ms: o custo de um arquivo a mais se lê contra o pior caso anterior. O menor arquivo que gera requisição a mais, a `KaTeX_Size4`, não cabe no teto.

## Reservas métricas

- **Condensed e Mono:** com `optimizedFallbacks` no padrão, o Astro gera para cada face uma reserva sobre `local("Arial")` (`local("Courier New")` na Mono), que não existe no runner do CI. Por isso, logo depois dessa face, vêm `Metric Sans` e `Metric Mono`, no fim do `global.css`: só `local()` de fontes de mesmas métricas (Liberation Sans e Arimo; Liberation Mono e Cousine), com os descritores da face gerada, conferidos pelo F8 de `tests/e2e/fonts.spec.ts`.
- **Plex Sans:** `optimizedFallbacks: false`, porque a reserva do Astro usa a Arial regular também no 600 e no itálico, e isso muda a largura e a quebra da linha. A `Metric Plex Sans`, no fim do `global.css`, tem uma face só com `local()` para cada face da Plex Sans, com os descritores da conta do Astro (Capsize) sobre o arquivo dela. O teste "fallback métrico da Plex Sans por face" guarda a ordem e a largura.
- **KaTeX:** o `src/styles/katex-metric.css`, importado logo depois do CSS do KaTeX, dá a cada face admitida uma reserva só com `local()` de fontes serifadas, com `ascent-override` e `descent-override` da `hhea` do `.woff2` dela e sem `size-adjust`, e a acrescenta depois da família do KaTeX nas regras do CSS dele. Na guarda, elas contam como reserva pelos nomes de `tests/e2e/katex-metric.ts`. A largura dos glifos continua a da reserva, e o Safari estável ainda não aplica os descritores. A `KaTeX_Size3` vem embutida no CSS como `data:` e não conta.
- **Atualizar uma fonte:** trocar o arquivo e refazer os descritores da reserva dela.
