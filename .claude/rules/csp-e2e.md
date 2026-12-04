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

A CSP, as origens e as regras do `_headers` estão na SPEC §10 ("Headers e redirecionamentos" e "Cache na edge") e no RNF-06.

## `_headers`

- É gerado no build (`src/integrations/headers.ts`). Não edite `dist/_headers` nem crie `public/_headers`.
- Origem nova no `script-src`, no `form-action`, no `connect-src` ou no `frame-src`, ou credencial no envio ao Kit, é "Pare e pergunte".

## Por que cada diretiva

- **`frame-src https://giscus.app`:** o iframe dos comentários, criado pelo script do site. O giscus.app não entra no `script-src` nem no `style-src`.
- **`form-action https://app.kit.com`:** o envio da newsletter. O POST vai a `app.kit.com/forms/<id>/subscriptions`, que responde 302 para `app.kit.com/forms/success`, a mesma origem. O link de confirmação do e-mail não passa pelo `form-action`.
- **`connect-src https://app.kit.com`:** o mesmo envio por `fetch`. O Kit responde 200 JSON, sem redirect, com `access-control-allow-origin: *`, e o pedido vai sem credencial.
- **`https://static.cloudflareinsights.com` no `script-src`:** o beacon do Web Analytics automático (`/beacon.min.js/v<versão>`, por isso a origem sem caminho). O beacon manda os dados para o `/cdn-cgi/rum` do próprio domínio, e o `connect-src` fica `'self'`.
- **`style-src-attr 'unsafe-inline'`:** os atributos `style` do Shiki e do KaTeX mudam a cada post; o `'unsafe-hashes'`, com um hash por valor, não cabe na linha de 2.000 caracteres. O `'unsafe-inline'` do `style-src` só vale em navegador que não conhece `style-src-elem` e `style-src-attr`.
- **`font-src data:`:** a `KaTeX_Size3`, que o Vite embute no CSS.
- **Hashes:** o `application/ld+json` não executa e fica fora. O `favicon.svg` tem um `<style>` (o modo escuro) e entra.
- **`Permissions-Policy`:** nega o que o site não usa e deixa no padrão o clipboard (o Copiar usa `navigator.clipboard.writeText`) e o fullscreen.

## Testes

- Os testes de headers usam GET, e não HEAD. Headers repetidos chegam em linhas separadas, e não unidos por vírgula: os testes contam ocorrências.
- O `effectiveHeaders` dos testes só casa caminho e não vê a regra do `workers.dev`.
- Nenhum teste fala com o Kit: o `newsletter.spec.ts` atende o envio por `page.route`, separando o `fetch` do `document`.
- Nenhum teste do Playwright fala com giscus.app: spec que percorre as páginas ou rola até o fim do post chama `blockGiscus` (`tests/e2e/giscus.ts`), e de novo depois de cada `page.unrouteAll()`, que o desfaz.
- O giscus lê o `giscus.json` do `main`: origem recusada faz o iframe ir ao `github.com`, e a CSP o barra. O Lighthouse das fixtures carrega o widget de verdade no post curto, numa porta aleatória do `localhost`. Por isso uma mudança nas origens só vale depois do merge, também para o CI do PR.
