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

- **Lighthouse 13:** o LCP simulado dos posts é igual ao FCP e não muda com os arquivos de fonte. O custo das fontes é a guarda de `tests/e2e/font-budget.spec.ts`, e não o LCP (SPEC §9).
- **Audits:** vários viraram insights (`lcp-breakdown-insight` no lugar de `largest-contentful-paint-element`). Seguem `largest-contentful-paint`, `cumulative-layout-shift`, `layout-shifts`, `network-requests` e `total-byte-weight`.
