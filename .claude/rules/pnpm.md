---
paths:
  - "package.json"
  - "pnpm-workspace.yaml"
  - "pnpm-lock.yaml"
---

# pnpm

- **pnpm 12:** a configuração (`overrides`, `allowBuilds`) fica no `pnpm-workspace.yaml`. O campo `pnpm` do `package.json` não é lido desde o pnpm 11.
- **Subir:** `pnpm update <pacote>` fica na faixa do `package.json`. Numa versão 0.x, a faixa não passa para a menor seguinte (`^0.15.1` não aceita a 0.16): use `--latest`.
- **`pnpm audit`:** termina sem aviso. Um aviso novo num transitivo se resolve com `pnpm update <pacote>` quando a faixa do pai aceita a versão corrigida, e com `overrides` quando não.
- **`overrides` de hoje**, e quando cada um sai:
  - `katex`: alinha o `rehype-katex` e o `remark-math` à versão direta. Ao subir o `katex`, suba o override junto.
  - `"@tailwindcss/typography>postcss-selector-parser": ^6.1.5`: sai quando o `@tailwindcss/typography` pedir 6.1.5 ou mais (`pnpm view @tailwindcss/typography dependencies`); hoje ele fixa 6.0.10.
  - `"linkinator>glob": ^14.0.6`: sai quando o `linkinator` pedir o `glob` 14.0.6 ou mais.
  - `"miniflare>ws": ^8.23.0`: sai quando o `miniflare` do `wrangler` pedir o `ws` 8.23.0 ou mais; hoje ele fixa uma versão exata.
