---
paths:
  - "src/**/*.{astro,svelte,ts,css}"
  - "scripts/lib/**"
  - "astro.config.mjs"
---

# Tailwind

- **Tailwind v4:** a configuração fica no CSS (`@import "tailwindcss" source("..")`, `@theme`, `@plugin "@tailwindcss/typography"`), pelo plugin `@tailwindcss/vite`. Não existe `tailwind.config.js` e não se usa `@astrojs/tailwind`.
- **Detecção de classes:** o `source("..")` a limita a `src/`. Classe escrita só fora de `src/` (em `specs/`, `tests/`, na raiz) não é gerada; dentro de `src/`, todo texto vira CSS, até o dos docs.
- **Cadernos:** o `@source not "../content/posts/*/notebooks/__marimo__";` (caminho relativo ao `global.css`) tira da detecção a sessão dos cadernos. Um `__marimo__/` fora de `notebooks/` continua lido.
- **Traduções:** o `@source not "../content/posts/*/index.en.{md,mdx}";` tira da detecção o inglês dos posts, cuja prosa vira classe (`static`, `table`, `hidden`). A tradução copia os componentes e as props do original, que já entra na detecção. O dicionário `en` de `src/i18n/` continua lido.
- **Código só de verificação** fica em `scripts/lib/`, fora da detecção: uma lista de tags ou de nomes em `src/` vira classe no CSS de todas as páginas.
