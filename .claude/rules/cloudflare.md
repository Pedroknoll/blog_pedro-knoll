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

O que cada parte faz está na SPEC §10; aqui, como está montado.

- **Workers com Static Assets**, e não Pages: nada de `wrangler pages deploy` nem `@astrojs/cloudflare` (o site é estático, sem adapter). O `.dev.vars` está no `.gitignore`.
- **Alvo:** comando do Wrangler que publica ou migra leva `--env=""` (produção) ou `--env preview`. Sem alvo, com um `env` no arquivo, o `wrangler deploy` avisa.

## `wrangler.jsonc`

- O `database_id` não é secret: sem token da conta, ele não abre o banco.
- O nível de cima não tem `vars`. No Worker `blog`, o `VOTES_WRITE` só entra no `wrangler dev` dos testes, por `--var`: o custom domain reescreve o pedido local para `http://pedroknoll.com`, e só `VOTES_WRITE=local` aceita essa escrita.
- A rota `pedroknoll.com` com `custom_domain: true` é o Custom Domain: o `wrangler deploy` do merge cria o DNS e o certificado; o `wrangler versions upload` do preview não publica rota.
- Com rota, o padrão de `workers_dev` passa a `false`; o `true` explícito mantém o `blog.p-giacometo.workers.dev`.
- O `preview_urls: false` desliga as Version URLs do `blog`. Omitir o campo não muda o que já está na Cloudflare.

## `env.preview` (o Worker `blog-preview`)

- O `vars` e o `d1_databases` não passam do nível de cima para o ambiente, e o `routes` passa. Por isso o bloco repete o D1, com o `blog-votes-preview` e as mesmas migrações, e põe `routes: []`.
- O `preview_urls: true` liga as Version URLs, e o `VOTES_WRITE: "preview"` deixa o POST gravar num host do `workers.dev` com a Origin `https://` do mesmo host.

## Segredos e migrações

- **`VOTE_IP_SALT`:** secret de cada Worker, fora do GitHub, um valor em cada, gravado uma vez com `wrangler secret put VOTE_IP_SALT --env preview` (ou `--env=""`). Cada versão o herda, e o `wrangler deploy` mantém os secrets. Trocar o de produção muda o hash de quem já votou (RNF-11).
- **Migrações:** no merge, `wrangler d1 migrations apply DB --remote` roda com `--env=""` e com `--env preview`, antes do deploy. O preview de um PR que traz migração só a vê depois do merge.
- **GitHub, no repositório:** `CLOUDFLARE_PREVIEW_API_TOKEN` (Account API token com escopo Specified Workers, só o `blog-preview`, papel Editor; sem D1 e sem zona), `CLOUDFLARE_ACCOUNT_ID` e a variável `SITE_URL`.
- **GitHub, no Environment `production`** (regra de branch só para `main`): `CLOUDFLARE_API_TOKEN` (Workers · Editor e D1 Edit na conta, que também migra o `blog-votes-preview`; só na zona `pedroknoll.com`, Zone · Workers Routes · Write).
