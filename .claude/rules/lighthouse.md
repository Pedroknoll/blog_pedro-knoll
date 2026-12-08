---
paths:
  - "lighthouserc.cjs"
  - "scripts/lighthouse-scope.mjs"
  - "scripts/lib/lighthouse-scope.ts"
  - "scripts/lib/lighthouse-sample.ts"
  - "tests/unit/lighthouse-scope.test.ts"
  - "tests/unit/lighthouse-sample.test.ts"
  - ".github/workflows/ci.yml"
  - ".github/workflows/lighthouse-all.yml"
  - "tests/e2e/font-budget.spec.ts"
  - "tests/e2e/quality.spec.ts"
---

# Lighthouse

- **Lighthouse 13:** o LCP simulado dos posts é igual ao FCP e não muda com os arquivos de fonte. O custo das fontes é a guarda de `tests/e2e/font-budget.spec.ts`, e não o LCP (SPEC §9).
- **Audits:** vários viraram insights (`lcp-breakdown-insight` no lugar de `largest-contentful-paint-element`). Seguem `largest-contentful-paint`, `cumulative-layout-shift`, `layout-shifts`, `network-requests` e `total-byte-weight`.
- **Passe semanal (`lighthouse-all.yml`):** o GitHub desliga o `schedule` de um repositório público depois de 60 dias sem commit, e o e-mail de falha vai para quem editou o cron por último. O `workflow_dispatch` só aparece depois que o arquivo está na `main`.
- **Config:** o `lhci` carrega o `lighthouserc.cjs` uma vez por subcomando (collect, assert, upload), e o que o config imprime sai repetido no log. Ele carrega o `scripts/lib/lighthouse-sample.ts` por `require()`. Um spec do Playwright que importe esse `.ts` por `import` faz o `require()` do config falhar no `export`; por isso o spec o carrega por `createRequire`, como o config.
