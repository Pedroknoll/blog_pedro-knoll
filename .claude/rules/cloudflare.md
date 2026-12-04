---
paths:
  - "wrangler.jsonc"
  - "worker/**"
  - "migrations/**"
  - "playwright.api.config.ts"
  - "tests/api/**"
  - ".github/workflows/**"
  - ".dev.vars*"
---

# Cloudflare

- **Cloudflare:** o site roda em **Workers com Static Assets**. Não é Pages: nada de `wrangler pages deploy` nem `@astrojs/cloudflare` (o site é estático, sem adapter). O `.dev.vars` está no `.gitignore`. `VOTES_WRITE` nunca entra no nível de cima do `wrangler.jsonc`: no `wrangler dev`, o custom domain reescreve o pedido local para `http://pedroknoll.com`, e só `VOTES_WRITE=local` aceita essa escrita. Comando do Wrangler que publica ou migra pede o alvo: `--env=""` para a produção, `--env preview` para o preview. O Worker de `/api/*`, o preview (`env.preview`), os tokens e o `VOTE_IP_SALT` estão na SPEC §10 e no ADR-04.
