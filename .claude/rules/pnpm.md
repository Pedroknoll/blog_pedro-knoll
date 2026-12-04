---
paths:
  - "package.json"
  - "pnpm-workspace.yaml"
  - "pnpm-lock.yaml"
---

# pnpm

- **pnpm 12:** a configuração (`overrides`, `allowBuilds`) fica no `pnpm-workspace.yaml`, com o motivo de cada override em comentário. O campo `pnpm` do `package.json` não é lido desde o pnpm 11.
- **Subir:** `pnpm update <pacote>` fica na faixa do `package.json`. Numa versão 0.x, a faixa não passa para a menor seguinte (`^0.15.1` não aceita a 0.16): use `--latest`.
- **`pnpm audit`** termina sem aviso.
