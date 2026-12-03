---
paths:
  - "src/**/*.{astro,svelte,ts,css}"
  - "scripts/lib/**"
  - "astro.config.mjs"
---

# Tailwind

- **Tailwind v4:** configuração no CSS (`@import "tailwindcss" source("..")`, `@theme`, `@plugin "@tailwindcss/typography"`), integrada pelo plugin `@tailwindcss/vite`. O `source("..")` limita a detecção de classes a `src/` (T-50): texto em `specs/`, em `tests/` e na raiz não gera CSS, e classe escrita só fora de `src/` não é gerada. Dentro de `src/`, o `@source not "../content/posts/*/notebooks/__marimo__";` (caminho relativo ao `global.css`) tira da detecção a sessão dos cadernos (T-103); o resto de `src/` continua lido, inclusive um `__marimo__/` fora de `notebooks/` e o texto dos docs, que também vira CSS. Código que só os scripts de verificação usam fica em `scripts/lib/`, fora da detecção: uma lista de tags ou de nomes em `src/` vira classe no CSS de todas as páginas (T-104). Não existe `tailwind.config.js` e não se usa `@astrojs/tailwind`.
