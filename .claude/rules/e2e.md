---
paths:
  - "tests/e2e/**"
  - "playwright.config.ts"
---

# Testes E2E

- **Headers:** os testes usam GET, e não HEAD. Headers repetidos chegam em linhas separadas, e não unidos por vírgula: os testes contam ocorrências. O `effectiveHeaders` dos testes só casa caminho e não vê a regra do `workers.dev`.
- **Kit:** nenhum teste fala com o Kit. O `newsletter.spec.ts` atende o envio por `page.route`, separando o `fetch` do `document`.
- **giscus:** nenhum teste do Playwright fala com giscus.app. Spec que percorre as páginas ou rola até o fim do post chama `blockGiscus` (`tests/e2e/giscus.ts`), e de novo depois de cada `page.unrouteAll()`, que o desfaz.
