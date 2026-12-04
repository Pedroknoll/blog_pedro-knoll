---
paths:
  - "astro.config.mjs"
  - "src/assets/fonts/**"
  - "src/styles/global.css"
  - "src/layouts/**"
  - "src/components/**/*.{astro,svelte}"
  - "src/pages/**/*.astro"
  - "src/pages/blog/*/og.png.ts"
  - "tests/e2e/font*.spec.ts"
  - "tests/e2e/katex-metric.ts"
  - "tests/e2e/quality.spec.ts"
  - "src/styles/katex-metric.css"
  - "scripts/measure-katex-fonts.mjs"
---

# Fontes

As famílias e os pesos estão na BRAND §5 e na SPEC §9; aqui, como estão montados.

## Arquivos e nomes

- Fonts API do Astro, `fontProviders.local()` com os arquivos de `src/assets/fonts/` (os bytes do Fontsource 5.3.0; nome pelo hash do conteúdo). Sem pacote `@fontsource`, sem provedor remoto (o nome viria da URL, e o `cache.spec.ts` reprova) e sem Google Fonts.
- Três famílias: IBM Plex Sans Condensed (display, só 600 normal; um itálico num título sai sintetizado), IBM Plex Sans e IBM Plex Mono (só 400).
- Componente e página usam os tokens `--font-display`, `--font-sans` e `--font-mono`. A Plex Sans entra no texto e a Plex Mono no código pela troca de `--font-sans` e `--font-mono`.
- As variáveis de família (`--font-plex-condensed`, `--font-plex-sans`, `--font-plex-mono`) só aparecem no `astro.config.mjs`, no `BaseLayout.astro`, no `@theme inline` do `global.css` e nos testes E2E, que leem a família pela variável.
- As da imagem OG (`--font-og-display`, `--font-og-mono`, só `ttf`, sem `<Font>`) só aparecem no `astro.config.mjs` e em `src/pages/blog/[slug]/og.png.ts`.
- O Astro põe um sufixo de hash no nome da família: use o token ou a variável do `cssVariable`, nunca o nome escrito à mão.

## Custo

- Face nova numa página prova o custo pela guarda de `tests/e2e/font-budget.spec.ts`; o LCP do Lighthouse não muda com fonte (SPEC §9). Mudar a lista ou os tetos dessa guarda é decisão de escopo.
- Face nova do KaTeX: antes, meça o tempo até a math com `node scripts/measure-katex-fonts.mjs <dist> <caminho>...`. Ele mede quando chega o último `.woff2` do KaTeX (`font-display: block`: a fórmula fica invisível até lá), no Chromium com o viewport móvel e o `mobileSlow4G` do Lighthouse 13.6.0 com o ajuste aplicado (562,5 ms por requisição, 1474,56 kbps de descida, 675 kbps de subida, CPU 4×), mediana de 5.
- Nessa carga, toda página com fórmula mostra a math depois de 2000 ms; o custo de um arquivo a mais se lê contra o pior caso anterior. Os 6 arquivos admitidos somam 106.788 bytes, e o menor que gera requisição a mais, a `KaTeX_Size4` (4.928 bytes), não cabe.

## Reservas métricas

- **Condensed e Mono:** com `optimizedFallbacks` no padrão, o Astro gera para cada face uma reserva sobre `local("Arial")` (`local("Courier New")` na Mono), sempre sobre a regular e com as métricas do primeiro arquivo da família. Essas fontes não existem no runner do CI. Por isso, logo depois dessa face, vêm `Metric Sans` e `Metric Mono`, no fim do `global.css`: `@font-face` só com `local()` de fontes de mesmas métricas (Liberation Sans e Arimo; Liberation Mono e Cousine; pelo nome completo e pelo PostScript), com peso, estilo e descritores iguais aos da face gerada, conferidos pelo F8 de `tests/e2e/fonts.spec.ts`.
- **Plex Sans:** `optimizedFallbacks: false`, porque a Arial regular na reserva do 600 e do itálico muda a largura e a quebra da linha. A `Metric Plex Sans`, no fim do `global.css`, tem três faces só com `local()`: 400 normal (Arial, Liberation Sans, Arimo), 600 normal (as Bold) e 400 itálico (as Italic), pelo nome completo e pelo PostScript, com `size-adjust`, `ascent-override` e `descent-override` pela conta do Astro (Capsize) sobre o arquivo de cada face e `line-gap-override: 0%`. O teste "fallback métrico da Plex Sans por face" exige a família logo depois da Plex Sans, essa ordem de `local()` e, no canvas a 1000 px, largura a no máximo 1,5% da face da Plex (a 100 px, o Chromium arredonda cada glifo).
- **KaTeX:** `src/styles/katex-metric.css`, importado logo depois do CSS do KaTeX, tem `KaTeX Metric Main` (normal e negrito), `Math` (itálico), `Size1`, `Size2` e `AMS`, só com `local()` (Liberation Serif, Times New Roman, Noto Serif, Droid Serif; no negrito, as Bold), com `ascent-override` e `descent-override` da `hhea` de cada `.woff2` (Main 90/27%, Main-Bold 95/27%, Math 72/22%, Size1 85/35%, Size2 136/86%, AMS 100/46%), `line-gap-override: 0%` e sem `size-adjust`. Elas entram depois da família do KaTeX nas 13 regras do CSS dele que declaram essas famílias; na guarda, contam como reserva pelos nomes de `tests/e2e/katex-metric.ts`. O teste "fallback métrico do KaTeX na fixture-mdx" confere ascendente e descendente com 1 px de tolerância a 100 px. A largura dos glifos continua a da reserva, e o Safari estável ainda não aplica os descritores. A `KaTeX_Size3` vem embutida no CSS como `data:` e não conta.
- **Atualizar uma fonte:** trocar o arquivo e conferir os descritores das reservas.
