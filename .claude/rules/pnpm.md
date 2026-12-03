---
paths:
  - "package.json"
  - "pnpm-workspace.yaml"
  - "pnpm-lock.yaml"
---

# pnpm

- **pnpm 12:** a configuração do pnpm (`overrides`, `allowBuilds`) fica no `pnpm-workspace.yaml`; o campo `pnpm` do `package.json` não é lido desde o pnpm 11. O `overrides` do `katex` alinha o `rehype-katex` e o `remark-math` à versão direta: ao subir o `katex`, suba o override junto (T-68). O `"@tailwindcss/typography>postcss-selector-parser": ^6.1.5` (T-84) leva o parser que o `@tailwindcss/typography` fixa em 6.0.10 à versão que corrige um alerta do Dependabot; ele sai quando o `@tailwindcss/typography` pedir 6.1.5 ou mais (`pnpm view @tailwindcss/typography dependencies`). O `"linkinator>glob": ^14.0.6` sai quando o `linkinator` pedir o `glob` 14.0.6 ou mais, e o `"miniflare>ws": ^8.23.0` sai quando o `miniflare` do `wrangler` pedir o `ws` 8.23.0 ou mais; hoje ele fixa uma versão exata (T-143). O `pnpm audit` termina sem aviso; um aviso novo se resolve como esses: `pnpm update` quando a faixa do pai aceita a versão corrigida, `overrides` quando não. Transitivo cuja faixa do pai já aceita a versão corrigida sobe com `pnpm update <pacote>`, sem `overrides`.
