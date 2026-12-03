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
---

# Fontes

- **Fontes:** Fonts API do Astro, `fontProviders.local()` com os arquivos de `src/assets/fonts/` (os bytes do Fontsource 5.3.0; nome pelo hash do conteúdo, T-95), três famílias (IBM Plex Sans Condensed, IBM Plex Sans, IBM Plex Mono). Tokens `--font-display`, `--font-sans` e `--font-mono`. As variáveis de família (`--font-plex-condensed`, `--font-plex-sans`, `--font-plex-mono`) só aparecem no `astro.config.mjs`, no `BaseLayout.astro`, no bloco `@theme inline` do `global.css` e nos testes E2E, que leem a família pela variável. As da imagem OG (`--font-og-display`, `--font-og-mono`, só `ttf`, sem `<Font>`) só aparecem no `astro.config.mjs` e em `src/pages/blog/[slug]/og.png.ts` (T-23). Componente e página usam o token; a IBM Plex Sans entra no texto e a IBM Plex Mono no código pela troca de `--font-sans` e `--font-mono`. Sem pacote `@fontsource`, sem provedor remoto (o nome viria da URL, e o `cache.spec.ts` reprova) e sem Google Fonts. O Astro acrescenta um sufixo de hash ao nome da família; use sempre o token ou a variável do `cssVariable`, nunca o nome da família escrito à mão. A IBM Plex Mono entra só no peso 400. Tarefa que acrescenta face de fonte numa página mede antes e depois com o Lighthouse. Mudar a lista ou os tetos do `font-budget.spec.ts` é decisão de escopo.
- **Fonte de display:** IBM Plex Sans Condensed, só o peso 600 normal, sem itálico declarado; um trecho em itálico num título usa o itálico sintetizado. Sem tamanho mínimo próprio (T-60). Outra face nas páginas só depois de uma tarefa medir.
