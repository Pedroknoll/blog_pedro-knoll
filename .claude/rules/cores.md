---
paths:
  - "src/**/*.{astro,svelte,css}"
  - "src/styles/shiki/*.json"
  - "src/assets/brand/**"
  - "src/lib/ui-classes.ts"
  - "tests/unit/color-tokens.test.ts"
---

# Cores

- **Cores:** só a lista fechada do CSS global: `surface`, `sheet`, `ink`, `muted`, `pencil`, `line`, `accent`, `highlight`, `success`, `grid`, `grid-strong`. O `success` (o verdete da BRAND) é só do card de sucesso da newsletter. Sem nome paralelo `--papel` / `--prussia`. A classe `.palette-inverse` do `global.css` aplica a um bloco os neutros do tema oposto (card da newsletter), sem token novo. Sem `dark:` e sem `@custom-variant dark`. Hex de desenho só em `src/assets/brand/`. As variáveis de `src/styles/global.css` e os JSON do Shiki também carregam hex, porque são a definição da paleta e o tema não lê variável CSS; componente, página e layout não; o `tests/unit/color-tokens.test.ts` varre os `.astro` de `src/layouts/`, `src/pages/` e `src/components/` (e os `.svelte` da `viz`).
