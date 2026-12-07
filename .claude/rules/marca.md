---
paths:
  - "src/**/*.{astro,svelte,css}"
  - "src/styles/shiki/*.json"
  - "src/assets/brand/**"
  - "src/lib/ui-classes.ts"
  - "tests/unit/color-tokens.test.ts"
---

# Cores e ícones

## Cores

- Só a lista fechada do CSS global: `surface`, `sheet`, `ink`, `muted`, `pencil`, `line`, `accent`, `brand`, `highlight`, `success`, `grid`, `grid-strong`.
- O `success` (o verdete) é só do card de sucesso da newsletter.
- O `brand` (o terracota) é só do nó central do símbolo e do ponto da assinatura; o que se clica fica em `accent`.
- Sem nome paralelo (`--papel`, `--prussia`), sem `dark:` e sem `@custom-variant dark`.
- A classe `.palette-inverse` do `global.css` aplica a um bloco os neutros do tema oposto (o card da newsletter), sem token novo.
- Hex só em `src/assets/brand/` (desenho), nas variáveis do `src/styles/global.css` e nos JSON do Shiki (a definição da paleta; o tema não lê variável CSS). Componente, página e layout, não: o `tests/unit/color-tokens.test.ts` varre os `.astro` de `src/layouts/`, `src/pages/` e `src/components/` e os `.svelte` da `viz`.

## Ícones

- Import default do `.svg` como componente Astro. A lista e o desenho estão na BRAND §7.
- Só o aceno é animado: a animação (classes `pka-`) fica no CSS global e para com `prefers-reduced-motion`. Os outros ícones são parados.
- O aceno da saudação fica no fim do `h1`, depois do ponto, com `aria-hidden`.
