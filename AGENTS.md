# Agent

Blog técnico estático no estilo do Hugging Face Blog: Astro 7 gera o HTML, a Cloudflare serve os arquivos e, só em `/api/*`, um Worker com D1, o caderno marimo de um post abre no molab, e Python só roda na máquina do autor (dados dos posts). Autor único, conteúdo em pt-BR.

- **O quê:** `[specs/SPEC.md](specs/SPEC.md)` é a fonte de verdade. Requisitos têm IDs (`RF-xx`, `RNF-xx`, `ADR-xx`).
- **Identidade:** `[specs/BRAND.md](specs/BRAND.md)`, só a seção citada pela tarefa. Se a marca e a SPEC discordarem no comportamento, seguir a SPEC e avisar.
- **Em que ordem:** `[specs/ROADMAP.md](specs/ROADMAP.md)` tem as tarefas (`T-xx`), dependências, gates e status.
- **Este arquivo:** como trabalhar no repositório. Pastas com regras próprias têm um `AGENTS.md` aninhado, que complementa este e prevalece no que for mais específico.



## Trilhas

Toda mudança entra por uma de três trilhas. Na dúvida, a completa.

| Trilha | Quando | Branch | Prova | ROADMAP |
| --- | --- | --- | --- | --- |
| **Post** | Só arquivos dentro de `src/content/posts/<slug>/` | `post/<slug>` | CI verde e preview olhado a 360 px e no desktop | Não entra: sem ID e sem handoff |
| **Tarefa leve** | Docs, dependência da lista da SPEC §9, correção sem mudança de comportamento | `t-XX-descricao-curta` | CI verde; plano de uma linha e a saída que prova, no PR | Tarefa `concluída` e handoff de 1 linha |
| **Tarefa completa** | Comportamento novo (RF ou RNF), infraestrutura, budget, CSP, schema | `t-XX-descricao-curta` | Os passos abaixo | Tarefa `concluída` e handoff de até 3 linhas |

Um post que precisa mudar algo fora da pasta dele não é post: a mudança vira tarefa, e o post espera (RNF-14). As pastas `fixture-*` de `src/content/posts/` são fixtures de teste, não posts: mudar uma é tarefa (T-39). O detalhe de uma tarefa (o que foi medido, tentado e descartado) fica na descrição do PR; o handoff guarda só o que a próxima tarefa precisa saber.

## Como trabalhar uma tarefa completa

1. Leia a linha da tarefa no `ROADMAP.md` e o registro de handoff das tarefas de que ela depende. As tarefas das Fases 0 a 4 estão em `specs/arquivo/`: a linha delas em `roadmap-fases-0-a-3.md` e `roadmap-fase-4.md`, e o handoff em `handoff-ate-2026-11-10.md` (até a T-20), `handoff-2026-11-10-a-2026-11-18.md` (da T-75 à T-105) e `handoff-2026-11-18-a-2026-11-30.md` (da T-106 à T-138; o da T-86 fica no ROADMAP enquanto a T-137 depender dele).
2. Leia só as seções da SPEC ligadas aos requisitos citados. Não leia a spec inteira por hábito. Se a tarefa citar o BRAND, leia só essa seção.
3. **Antes de editar código**, apresente um plano curto e espere confirmação: arquivos a criar ou mudar, o que fica fora, como vai provar. O mesmo plano vai para a descrição do PR.
4. Testes primeiro, nas tarefas que entregam comportamento (RF ou RNF). Tire o `test.fixme` dos cenários da tarefa, ou escreva os testes a partir dos critérios de aceite da SPEC §3, §4 e §11. **Rode-os e mostre que falham antes de implementar**: um teste que já passa sem o código não prova nada.
  - Exceções: spikes (T-03, T-04, T-05) provam com o doc em `specs/spikes/`; tarefas de infraestrutura (T-01, T-02, T-13, T-36, T-50, T-59) provam com o comando ou o pipeline rodando e com a saída colada no PR. Não invente testes artificiais para elas.
5. Implemente até os testes e os gates ficarem verdes.
6. Feche: tarefa `concluída` e entrada de handoff de até 3 linhas no `ROADMAP.md`; `SPEC.md` atualizado se o comportamento mudou, no requisito e na seção, sem parágrafo de revisão no topo (a revisão fica no handoff e no PR); tudo no mesmo PR.

Uma tarefa = um PR, num branch `t-XX-descricao-curta`. Trabalho descoberto no caminho vira tarefa nova no roadmap, não escopo extra. Na tarefa leve, o passo 3 vira uma linha de plano na descrição do PR, e os passos 4 e 5 viram o CI verde.

## Comandos


| Para                   | Comando                                                                        |
| ---------------------- | ------------------------------------------------------------------------------ |
| Servidor de dev        | `pnpm dev` (localhost:4321; sem o índice da busca)                             |
| Rodar como em produção | `pnpm build && pnpm exec wrangler d1 migrations apply blog-votes --local && pnpm exec wrangler dev` (localhost:8787) |
| Build completo         | `pnpm build` (Astro; o Pagefind indexa no fim)                                 |
| Build com rascunhos    | `SHOW_DRAFTS=true pnpm build`                                                  |
| Build de teste         | `SHOW_FIXTURES=true pnpm build` (o de produção mais as fixtures `fixture-*`; no CI, `--outDir dist-fixtures`) |
| Lint e tipos           | `pnpm lint` · `pnpm astro check` · `pnpm check:svelte` · `pnpm check:worker` · `uv run ruff check` |
| Cadernos               | `uv run marimo check --strict src/content/posts/*/notebooks/*.py` (o do job `lint`; um caderno: `uv run marimo check --strict <arquivo.py>`) |
| Testes unitários       | `pnpm vitest run`                                                              |
| Testes E2E             | `pnpm playwright test` (contra `astro preview` do build de teste; local, o webServer roda `SHOW_FIXTURES=true pnpm build`; de dentro de um agente, `env -u AI_AGENT -u CLAUDECODE -u CLAUDE_CODE_ENTRYPOINT pnpm playwright test`, porque o `astro preview` que detecta agente vai para segundo plano e o webServer acusa saída precoce) |
| Dados pré-calculados   | `uv run scripts/build-data.py <pasta do post>` (na máquina do autor; roda o `data/build.py` do post e grava o lock; sem argumento, todos) |
| Frescor dos dados      | `pnpm check:data` (também no `pnpm lint`; confere o `data.lock` sem Python)    |
| Figuras no `dist/`     | `pnpm check:svg` (depois do build; no de teste, `node scripts/check-svg.mjs dist-fixtures`; reprova tag que fecha o `svg`, T-104) |
| Tempo até a math      | `node scripts/measure-katex-fonts.mjs dist-fixtures /blog/fixture-formulas/` (depois do build; Slow 4G aplicado, mediana de 5; fora do CI, para a tarefa que medir um arquivo do KaTeX a mais, T-89) |


Sempre `pnpm`, nunca `npm` ou `yarn`. Sempre `uv run`, nunca `python` ou `pip` direto.

## Mapa

```text
specs/                  SPEC, ROADMAP, BRAND.md, spikes/, adr/ (só ADRs substituídos), arquivo/ (fases fechadas do ROADMAP, handoffs, revisões da SPEC e o texto das decisões Q1 a Q24; não leia por hábito)
src/site.config.ts      título, URL (SITE_URL) e autor (não existe collection de autores)
src/content.config.ts   collection `posts` com schema Zod 4
src/content/posts/<slug>/index.mdx   cada post é uma pasta: texto, capa, figs/, data/, notebooks/
src/content/comece-aqui.mdx          a página Comece aqui; editar é mudar só este MDX
src/content/inscricao-confirmada.mdx  o texto da página de inscrição confirmada; editar é mudar só este MDX (T-116)
src/content/posts/fixture-*/         fixtures de teste, só no build com SHOW_FIXTURES=true (T-39)
src/assets/avatar.jpg   foto do autor (T-125); variantes de 176 e 56 px pelo getImage (T-134)
src/assets/fonts/       as 7 fontes da marca (5 woff2, 2 ttf da OG) e o OFL.txt (T-95)
src/assets/brand/       pklog-simbolo{,-escuro,-currentcolor,-construcao,-pixel,-404}.svg
src/assets/brand/icones/  aceno.svg; icone-{artigo,prototipo,relogio,fogo,voto,busca,rss,sol,lua,email}.svg
src/assets/brand/og-ficha.ts  cores da imagem OG (T-23)
src/pages/blog/[slug]/og.png.ts  ficha OG do post sem capa, desenhada com o sharp (RF-16, T-23)
src/components/ui/      .astro estáticos
src/components/viz/     primitivas e exploráveis Svelte; sem client:* é figura estática (AGENTS.md próprio, criado antes da T-19; seção 9.8 do BRAND)
src/lib/viz/            geometria pura
src/components/marimo/  Notebook.astro, o botão do caderno (AGENTS.md próprio, criado antes da T-18; seções 9.6–9.7)
src/integrations/headers.ts   gera dist/_headers no build (uma CSP, na regra /*)
src/integrations/pagefind.ts  indexa dist/blog/*/index.html no fim do build (T-22)
src/lib/                getPublishedPosts, readingTime, seo, votes-catalog, votes-client, votes-dom, votes-format, ranking, home-lists, novo, tag-filter, tags, search-param, reading-list, search, post-toc, share, post-actions, copy-button, code-copy, list-order, related, og, og-image, giscus, post-comments, newsletter, newsletter-client, ui-classes (classes que mais de um componente usa)
src/pages/api/catalogo.json.ts   catálogo dos posts publicados; o público recebe 404 (T-121)
worker/                 Worker só para /api/* (T-121)
giscus.json             origens que podem embutir as discussões dos comentários (T-28)
migrations/             SQL do D1, 0001_votes.sql e 0002_vote_totals.sql (o total por post e o hash da rede, T-142)
src/styles/shiki/       pk-claro.json, pk-escuro.json
scripts/build-data.py   acha e roda o data/build.py de cada post e grava o data.lock; o pnpm check:data confere o lock (T-73, T-79)
scripts/lighthouse-scope.mjs  o que o job lighthouse mede, pelo diff do PR ou do push (T-86)
scripts/lib/            funções puras dos scripts (data-lock, lighthouse-scope, no-fixtures, page-js, svg-breakout, utf8), fora de src/, que o Tailwind lê; o teste unitário importa daqui
public/                 favicon.svg, favicon.ico, favicon-16.png, favicon-32.png, apple-touch-icon.png
tests/                  vitest (unit), playwright (e2e) e playwright contra o wrangler dev (api); literais das fixtures (slug e href) em tests/e2e/fixtures.ts; helper que mais de um spec usa (abrir a página, família da fonte, cor do token, mock dos votos, data) em tests/e2e/page-helpers.ts, e não copiado no spec
.claude/skills/         novo-post e as skills de bloco do post: post-prosa, post-figura, post-dados, post-caderno (T-80)
CLAUDE.md, .mcp.json    configuração do Claude Code: cada CLAUDE.md só importa o AGENTS.md da pasta (raiz, viz, marimo); o .mcp.json traz o Context7
```

Sem `icon-192.png` e sem `icon-512.png`. Não há `src/components/marimo/pk.css`: o molab não aplica o `css_file` do caderno (T-97).



## Convenções

- **Commits:** Conventional Commits citando o requisito, ex.: `feat(post): lateral do cabeçalho com o título ao rolar [RF-04]`.
- **Branches:** `main` é produção; toda mudança entra por PR com preview.
- **Complexidade:** o `eslint.config.js` reprova, em `src/`, `worker/` e `scripts/lib/`, função com complexidade acima de 15, mais de 30 instruções, profundidade acima de 4, mais de 90 linhas ou mais de 5 parâmetros. Passou, divida a função; exceção só com `eslint-disable-next-line <regra> -- <motivo>` (hoje, `svgBreakouts` e `checkDataDir`). O nível superior de um `<script>` de `.astro` escapa das regras: o script de componente fica em funções.
- **Componentes:** `.astro` para tudo que é estático; `.svelte` só quando houver estado no cliente. Hidratação padrão `client:visible`; `client:load` exige justificativa no PR. Exceção: em `src/components/viz/`, sem `client:*` é figura estática (0 JS); com `client:visible` é explorável.
- **Conteúdo:** as páginas acessam posts só por `getPublishedPosts()`, nunca por `getCollection('posts')` direto (é o que esconde rascunhos quando `SHOW_DRAFTS` não é `true`); o ESLint reprova importar `getCollection`, `getEntry` ou `getEntries` de `astro:content` fora de `src/lib/getPublishedPosts.ts`. Editar a Comece aqui é mudar só o MDX, e a página de inscrição confirmada, só `src/content/inscricao-confirmada.mdx` (título no frontmatter, texto e links no corpo). Teste de funcionalidade abre uma fixture, pelos literais de `tests/e2e/fixtures.ts`, nunca um post publicado; um laço sobre os posts publicados só confere o que vale para qualquer post (RNF-14, T-39).
- **Slug:** é o `id` da entrada, gerado pelo `generateId` do loader (nome da pasta). Não recalcule slug nas páginas.
- **Nomes:** identificadores de código em inglês; texto visível e rotas em pt-BR (`/blog/`, `/artigos/`, `/prototipos/`, `/mais-votados/`, `/comece-aqui/`, `/inscricao-confirmada/`, `/tags/[tag]`). A exceção fixada na SPEC é `/blog/[slug]`. `/tipos/` e `/page/[n]` não existem (T-123).
- **Alias:** `~/` aponta para `src/`.
- **Dados de gráfico:** importados de JSON/CSV da pasta do post no arquivo da figura (`figs/<Nome>.astro`), como na skill `post-figura`; nada de `fetch` em runtime. Datas chegam como string ISO e o componente converte. Dado que pede cálculo sai do `data/build.py` do post, rodado por `uv run scripts/build-data.py <pasta do post>`: entradas em `data/raw/`, saídas e `data.lock` em `data/`; mudou a entrada ou o `build.py`, rode de novo (SPEC §8). Dependência do `build.py` fica no bloco PEP 723 dele, com o `build.py.lock` do `uv lock --script` commitado (SPEC §9).
- **Cadernos:** complemento opcional de qualquer post: o `.py` fica em `notebooks/` na pasta do post, e o componente `Notebook`, no MDX, leva ao molab (`/wasm` por padrão; com `gpu`, a prévia estática, de onde o leitor com conta no molab roda no servidor). O blog não exporta nem hospeda caderno, e um post com caderno é `.mdx`. Detalhes na SPEC §6 e §7.
- **Cores:** só a lista fechada do CSS global: `surface`, `sheet`, `ink`, `muted`, `pencil`, `line`, `accent`, `highlight`, `success`, `grid`, `grid-strong`. O `success` (o verdete da BRAND) é só do card de sucesso da newsletter (T-138). Sem nome paralelo `--papel` / `--prussia`. A classe `.palette-inverse` do `global.css` aplica a um bloco os neutros do tema oposto (card da newsletter, T-116), sem token novo. Sem `dark:` e sem `@custom-variant dark`. Hex de desenho só em `src/assets/brand/`. As variáveis de `src/styles/global.css` e os JSON do Shiki também carregam hex, porque são a definição da paleta e o tema não lê variável CSS; componente, página e layout não; o `tests/unit/color-tokens.test.ts` varre os `.astro` de `src/layouts/`, `src/pages/` e `src/components/` (e os `.svelte` da `viz`).
- **Fontes:** Fonts API do Astro, `fontProviders.local()` com os arquivos de `src/assets/fonts/` (os bytes do Fontsource 5.3.0; nome pelo hash do conteúdo, T-95), três famílias (IBM Plex Sans Condensed, IBM Plex Sans, IBM Plex Mono). Tokens `--font-display`, `--font-sans` e `--font-mono`. As variáveis de família (`--font-plex-condensed`, `--font-plex-sans`, `--font-plex-mono`) só aparecem no `astro.config.mjs`, no `BaseLayout.astro`, no bloco `@theme inline` do `global.css` e nos testes E2E, que leem a família pela variável. As da imagem OG (`--font-og-display`, `--font-og-mono`, só `ttf`, sem `<Font>`) só aparecem no `astro.config.mjs` e em `src/pages/blog/[slug]/og.png.ts` (T-23). Componente e página usam o token; a IBM Plex Sans entra no texto e a IBM Plex Mono no código pela troca de `--font-sans` e `--font-mono`. Sem pacote `@fontsource`, sem provedor remoto (o nome viria da URL, e o `cache.spec.ts` reprova) e sem Google Fonts. O Astro acrescenta um sufixo de hash ao nome da família; use sempre o token ou a variável do `cssVariable`, nunca o nome da família escrito à mão. A IBM Plex Mono entra só no peso 400. Tarefa que acrescenta face de fonte numa página mede antes e depois com o Lighthouse. Mudar a lista ou os tetos do `font-budget.spec.ts` é decisão de escopo.
- **Ícones:** import default do `.svg` como componente Astro. Animação no CSS global. Versão parada em lista. `prefers-reduced-motion`. O aceno da saudação fica no fim do `h1`, depois do ponto, e leva `aria-hidden` (T-125).
- **Fonte de display:** IBM Plex Sans Condensed, só o peso 600 normal, sem itálico declarado; um trecho em itálico num título usa o itálico sintetizado. Sem tamanho mínimo próprio (T-60). Outra face nas páginas só depois de uma tarefa medir.
- **AGENTS aninhados:** marimo recebe as seções 9.6–9.7 e o que a T-97 ensinou (`specs/spikes/T-97-molab.md`); viz recebe a seção 9.8.



## Armadilhas de versão

A stack é recente e a sintaxe antiga ainda domina o que os modelos viram. Antes de usar uma API de que não tem certeza, consulte a documentação atual (Context7 ou web); não invente flags nem opções. Se a SPEC citar uma API que a doc atual contradiz, pare e avise em vez de seguir a SPEC.

- **Astro 7** (não 6: a doc do 6 está congelada)
  - Markdown e MDX passam pelo processador `unified()` de `@astrojs/markdown-remark`: em `markdown.processor` e em `mdx({ processor: unified({...}) })`. O padrão do Astro 7 é o Sätteri, que não roda plugins remark/rehype. `markdown.remarkPlugins` e `markdown.rehypePlugins` estão depreciados: não use.
  - O compilador Rust recusa tags não fechadas e não corrige aninhamento inválido (nada de `<div>` dentro de `<p>`).
  - `compressHTML: 'jsx'` é o padrão: o espaço entre elementos inline some. Use `{" "}` onde o espaço importa.
  - `src/fetch.ts` é nome reservado. Não crie esse arquivo.
  - Collections em `src/content.config.ts` com `loader: glob({ ..., generateId })`, não em `src/content/config.ts`.
  - `z` vem de `astro/zod`, não de `zod`. Para renderizar, `render(entry)` importado de `astro:content`, não `entry.render()`.
  - A Fonts API é `fonts` no topo do `defineConfig` e `<Font>` de `astro:assets`. `experimental.fonts` é do Astro 5.
  - O content layer guarda o HTML renderizado dos `.md` e só renderiza de novo quando o arquivo muda; o `.mdx` passa pelo Vite e é recompilado. Depois de mudar uma dependência do pipeline de Markdown (`remark-*`, `rehype-*`, `katex`), rode `pnpm build --force` antes de testar ou medir (T-68). O CI não guarda cache.
- **pnpm 12:** a configuração do pnpm (`overrides`, `allowBuilds`) fica no `pnpm-workspace.yaml`; o campo `pnpm` do `package.json` não é lido desde o pnpm 11. O `overrides` do `katex` alinha o `rehype-katex` e o `remark-math` à versão direta: ao subir o `katex`, suba o override junto (T-68). O `"@tailwindcss/typography>postcss-selector-parser": ^6.1.5` (T-84) leva o parser que o `@tailwindcss/typography` fixa em 6.0.10 à versão que corrige um alerta do Dependabot; ele sai quando o `@tailwindcss/typography` pedir 6.1.5 ou mais (`pnpm view @tailwindcss/typography dependencies`). O `"linkinator>glob": ^14.0.6` sai quando o `linkinator` pedir o `glob` 14.0.6 ou mais, e o `"miniflare>ws": ^8.23.0` sai quando o `miniflare` do `wrangler` pedir o `ws` 8.23.0 ou mais; hoje ele fixa uma versão exata (T-143). O `pnpm audit` termina sem aviso; um aviso novo se resolve como esses: `pnpm update` quando a faixa do pai aceita a versão corrigida, `overrides` quando não. Transitivo cuja faixa do pai já aceita a versão corrigida sobe com `pnpm update <pacote>`, sem `overrides`.
- **Zod 4:** `z.url()`, não `z.string().url()`; `{ error: '...' }`, não `{ message: '...' }`; `z.strictObject()` em vez de `.strict()`.
- **TypeScript:** fica em 6.x. O 7 ainda quebra `astro check` e `typescript-eslint` (peers `^5 || ^6`). Só subir quando os dois suportarem; confira os peers antes. O `tsconfig.json` não tem `baseUrl` (depreciado no 6, sem efeito no 7): o `paths` começa com `./` e resolve a partir do arquivo (T-83).
- **Svelte 5:** runes (`$props()`, `$state`, `$derived`, `$effect`). Eventos como atributo (`onclick`), não `on:click`. Nada de `export let`, `createEventDispatcher` ou stores para estado local. `lang="ts"` só com recursos de tipo, sem `enum`; o projeto não tem `svelte.config.js`. O `astro check` não confere tipos dentro do `.svelte`; quem confere é o `pnpm check:svelte`, que roda depois do `astro check` porque precisa do `.astro/types.d.ts` (T-75). O `astro-island` tem `display: contents` e não tem caixa: em teste, role até a figura ou meça a figura, nunca o island (T-19).
- **Tailwind v4:** configuração no CSS (`@import "tailwindcss" source("..")`, `@theme`, `@plugin "@tailwindcss/typography"`), integrada pelo plugin `@tailwindcss/vite`. O `source("..")` limita a detecção de classes a `src/` (T-50): texto em `specs/`, em `tests/` e na raiz não gera CSS, e classe escrita só fora de `src/` não é gerada. Dentro de `src/`, o `@source not "../content/posts/*/notebooks/__marimo__";` (caminho relativo ao `global.css`) tira da detecção a sessão dos cadernos (T-103); o resto de `src/` continua lido, inclusive um `__marimo__/` fora de `notebooks/` e o texto dos docs, que também vira CSS. Código que só os scripts de verificação usam fica em `scripts/lib/`, fora da detecção: uma lista de tags ou de nomes em `src/` vira classe no CSS de todas as páginas (T-104). Não existe `tailwind.config.js` e não se usa `@astrojs/tailwind`.
- **D3 v7:** módulos avulsos, nunca o pacote `d3`, e o DOM é do Svelte (SPEC §8, `src/components/viz/AGENTS.md`). Nenhum `d3-*` está instalado hoje; o primeiro entra pela lista da SPEC §9.
- **Cloudflare:** o site roda em **Workers com Static Assets**. Não é Pages: nada de `wrangler pages deploy` nem `@astrojs/cloudflare` (o site é estático, sem adapter). O `.dev.vars` está no `.gitignore`. `VOTES_WRITE` nunca entra no nível de cima do `wrangler.jsonc`: no `wrangler dev`, o custom domain reescreve o pedido local para `http://pedroknoll.com`, e só `VOTES_WRITE=local` aceita essa escrita. Comando do Wrangler que publica ou migra pede o alvo: `--env=""` para a produção, `--env preview` para o preview. O Worker de `/api/*`, o preview (`env.preview`, T-140), os tokens e o `VOTE_IP_SALT` estão na SPEC §10 e no ADR-04.
- **sharp e texto (T-23):** o `sharp` desenha texto pelo Pango, que só lê TTF: com woff2, cai noutra face sem erro. No macOS, o Pango usa as fontes do sistema e ignora o `text.fontfile`. O `src/lib/og-image.ts` grava as TTF e um `fonts.conf` numa pasta de `os.tmpdir()` e põe `FONTCONFIG_FILE` e `PANGOCAIRO_BACKEND=fc` antes do primeiro texto do processo, e assim só as fontes da marca existem. O `sharp` recorta o texto pela tinta, e não pela linha de base: cada linha leva uma escora invisível (`alpha="1"`).
- **Modo inline:** fora do projeto desde a T-106 (a T-32 saiu); não instale `@marimo-team/mdx-marimo`.
- **marimo:** o caderno roda no molab, e o que ele aceita (a versão, os dados com `mo.notebook_dir()`, o `css_file`, o branch com `/`, os pacotes no `/wasm`, o ruff dos cadernos) está no `src/components/marimo/AGENTS.md`. O marimo do grupo `dev` (`uv.lock`) é o 0.25.2, a versão do molab em 16/11/2026: o `marimo check` local confere o que o leitor roda (T-74). Sem arquivo, o `marimo check` varre a pasta atual e reprova o `data/build.py`; um caminho que não existe passa com 0 e sem aviso; no zsh, um glob sem caderno aborta o comando.
- **CSP e** `_headers`**:** a CSP, as origens e as regras do `_headers` estão na SPEC §10 ("Headers e redirecionamentos" e "Cache na edge") e no RNF-06. O arquivo é gerado no build (`src/integrations/headers.ts`); não edite `dist/_headers` nem crie `public/_headers`. Origem nova no `script-src`, no `form-action`, no `connect-src` ou no `frame-src`, ou credencial no envio ao Kit, é "Pare e pergunte". Os testes de headers usam GET: HEAD falhou no preview da T-05. O `effectiveHeaders` dos testes só casa caminho e não vê a regra do `workers.dev`. Nenhum teste fala com o Kit: o `newsletter.spec.ts` atende o envio por `page.route`, separando o `fetch` do `document`. Spec que percorre as páginas ou rola até o fim do post chama `blockGiscus` (`tests/e2e/giscus.ts`), de novo depois de cada `page.unrouteAll()`, que o desfaz: nenhum teste do Playwright fala com giscus.app. O giscus lê o `giscus.json` do `main`: origem recusada faz o iframe ir ao `github.com`, e a CSP o barra; o Lighthouse das fixtures carrega o widget de verdade no post curto, numa porta aleatória do `localhost`, e uma mudança nas origens só vale, também para o CI do PR, depois do merge.
- **Lighthouse 13 (T-94):** o LCP simulado dos posts é igual ao FCP e não muda com os arquivos de fonte; o custo das fontes é a guarda de `tests/e2e/font-budget.spec.ts`, e não o LCP (SPEC §9). Vários audits viraram insights (`lcp-breakdown-insight` no lugar de `largest-contentful-paint-element`); `largest-contentful-paint`, `cumulative-layout-shift`, `layout-shifts`, `network-requests` e `total-byte-weight` seguem. Numa versão 0.x, `pnpm update <pacote>` não passa para a menor seguinte (`^0.15.1` não aceita a 0.16): use `--latest`.



## Pare e pergunte

Não faça sem pedido explícito:

- Mudar uma decisão da SPEC §5 (ADRs) ou um requisito. Proponha a mudança no PR e espere.
- Relaxar um budget (Lighthouse, `check:js`), a CSP ou um teste. Teste errado é motivo para parar, não para editar o teste.
- Adicionar dependência (npm ou Python) **fora da lista pré-aprovada da SPEC §9**. As da lista podem ser instaladas na versão estável atual.
- Subir a versão maior de Astro, Svelte, Tailwind, Zod ou marimo.
- Fazer deploy de produção. Produção só sai pelo CI, no merge em `main`.
- Editar à mão `dist/`, o `data.lock` ou as saídas em `data/` de um post: são gerados. As entradas em `data/raw/` e o `data/build.py` são do autor.
- Dar push direto em `main` ou force-push.



## Definition of Done

Todas as trilhas:

- [ ] Lint, tipos, testes e budgets verdes no CI.
- [ ] Preview revisado em mobile (360 px) e desktop.

Post, além disso:

- [ ] Nenhum arquivo fora de `src/content/posts/<slug>/` no diff.

Tarefa leve, além do comum:

- [ ] Requisitos citados no PR e na mensagem de commit.
- [ ] `ROADMAP.md`: tarefa `concluída` e handoff de 1 linha.

Tarefa completa, além da leve:

- [ ] Testes do nível adequado escritos, vistos falhando antes e passando depois (spikes e infra: prova pelo doc de spike ou pela saída do pipeline).
- [ ] Handoff de até 3 linhas no lugar da linha única e, se for o caso, status do gate.
- [ ] `SPEC.md` atualizado se o comportamento mudou.