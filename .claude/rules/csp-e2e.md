---
paths:
  - "src/integrations/headers.ts"
  - "giscus.json"
  - "src/lib/giscus.ts"
  - "src/lib/newsletter*.ts"
  - "tests/e2e/**"
  - "playwright.config.ts"
---

# CSP e testes E2E

- **CSP e** `_headers`**:** a CSP, as origens e as regras do `_headers` estão na SPEC §10 ("Headers e redirecionamentos" e "Cache na edge") e no RNF-06. O arquivo é gerado no build (`src/integrations/headers.ts`); não edite `dist/_headers` nem crie `public/_headers`. Origem nova no `script-src`, no `form-action`, no `connect-src` ou no `frame-src`, ou credencial no envio ao Kit, é "Pare e pergunte". Os testes de headers usam GET: HEAD falhou no preview da T-05. O `effectiveHeaders` dos testes só casa caminho e não vê a regra do `workers.dev`. Nenhum teste fala com o Kit: o `newsletter.spec.ts` atende o envio por `page.route`, separando o `fetch` do `document`. Spec que percorre as páginas ou rola até o fim do post chama `blockGiscus` (`tests/e2e/giscus.ts`), de novo depois de cada `page.unrouteAll()`, que o desfaz: nenhum teste do Playwright fala com giscus.app. O giscus lê o `giscus.json` do `main`: origem recusada faz o iframe ir ao `github.com`, e a CSP o barra; o Lighthouse das fixtures carrega o widget de verdade no post curto, numa porta aleatória do `localhost`, e uma mudança nas origens só vale, também para o CI do PR, depois do merge.
