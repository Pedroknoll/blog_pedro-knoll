---
paths:
  - "lighthouserc.cjs"
  - "scripts/lighthouse-scope.mjs"
  - "scripts/lib/lighthouse-scope.ts"
  - "tests/unit/lighthouse-scope.test.ts"
  - ".github/workflows/ci.yml"
  - "tests/e2e/font-budget.spec.ts"
---

# Lighthouse

- **Lighthouse 13 (T-94):** o LCP simulado dos posts é igual ao FCP e não muda com os arquivos de fonte; o custo das fontes é a guarda de `tests/e2e/font-budget.spec.ts`, e não o LCP (SPEC §9). Vários audits viraram insights (`lcp-breakdown-insight` no lugar de `largest-contentful-paint-element`); `largest-contentful-paint`, `cumulative-layout-shift`, `layout-shifts`, `network-requests` e `total-byte-weight` seguem. Numa versão 0.x, `pnpm update <pacote>` não passa para a menor seguinte (`^0.15.1` não aceita a 0.16): use `--latest`.
