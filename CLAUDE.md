# Agent

Blog técnico estático no estilo do Hugging Face Blog: Astro 7 gera o HTML, a Cloudflare serve os arquivos e, só em `/api/*`, um Worker com D1, o caderno marimo de um post abre no molab, e Python só roda na máquina do autor (dados dos posts). Autor único, conteúdo em pt-BR.

- **O quê:** `[specs/SPEC.md](specs/SPEC.md)` é a fonte de verdade. Requisitos têm IDs (`RF-xx`, `RNF-xx`, `ADR-xx`).
- **Identidade:** `[specs/BRAND.md](specs/BRAND.md)`, só a seção citada pela tarefa. Se a marca e a SPEC discordarem no comportamento, seguir a SPEC e avisar.
- **Em que ordem:** `[specs/ROADMAP.md](specs/ROADMAP.md)` tem a fila das tarefas abertas (`T-xx`), com as dependências e o status.
- **Este arquivo:** como trabalhar no repositório. Pastas com regras próprias têm um `CLAUDE.md` aninhado, que complementa este e prevalece no que for mais específico. As regras de uma área ficam em `.claude/rules/` e carregam quando o agente abre um arquivo do `paths:` delas.



## Trilhas

Toda mudança entra por uma de três trilhas. Na dúvida, a completa.

| Trilha | Quando | Branch | Prova | ROADMAP |
| --- | --- | --- | --- | --- |
| **Post** | Só arquivos dentro de `src/content/posts/<slug>/` | `post/<slug>` | CI verde e preview olhado a 360 px e no desktop | Não entra: sem ID |
| **Tarefa leve** | Docs, dependência da lista da SPEC §9, correção sem mudança de comportamento | `t-XX-descricao-curta` | CI verde; plano de uma linha e a saída que prova, no PR | A linha da tarefa sai; o que a próxima precisa saber entra no CLAUDE.md ou na SPEC |
| **Tarefa completa** | Comportamento novo (RF ou RNF), infraestrutura, budget, CSP, schema | `t-XX-descricao-curta` | Os passos abaixo | A linha da tarefa sai; o que a próxima precisa saber entra no CLAUDE.md ou na SPEC |

Um post que precisa mudar algo fora da pasta dele não é post: a mudança vira tarefa, e o post espera (RNF-14). As pastas `fixture-*` de `src/content/posts/` são fixtures de teste, não posts: mudar uma é tarefa. O detalhe de uma tarefa (o que foi medido, tentado e descartado) fica na descrição do PR; o que a próxima tarefa precisa saber e não está óbvio no código vai para o CLAUDE.md ou para a SPEC.

## Como trabalhar uma tarefa completa

1. Leia a linha da tarefa no `ROADMAP.md`. O histórico de uma tarefa fechada está no PR dela, e não no repositório.
2. Leia só as seções da SPEC ligadas aos requisitos citados. Não leia a spec inteira por hábito. Se a tarefa citar o BRAND, leia só essa seção.
3. **Antes de editar código**, apresente um plano curto e espere confirmação: arquivos a criar ou mudar, o que fica fora, como vai provar. O mesmo plano vai para a descrição do PR.
4. Testes primeiro, nas tarefas que entregam comportamento (RF ou RNF). Tire o `test.fixme` dos cenários da tarefa, ou escreva os testes a partir dos critérios de aceite da SPEC §3, §4 e §11. **Rode-os e mostre que falham antes de implementar**: um teste que já passa sem o código não prova nada.
  - Exceções: um spike prova com um doc em `specs/spikes/`; uma tarefa de infraestrutura prova com o comando ou o pipeline rodando e com a saída colada no PR. Não invente testes artificiais para elas.
5. Implemente até os testes e os gates ficarem verdes.
6. Feche: a linha da tarefa sai do `ROADMAP.md` (item 3 do "Como usar" dele), e o que a próxima tarefa precisa saber entra no CLAUDE.md ou na SPEC; `SPEC.md` atualizado se o comportamento mudou, no requisito e na seção, sem parágrafo de revisão no topo (a revisão fica no PR); tudo no mesmo PR.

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
| Figuras no `dist/`     | `pnpm check:svg` (depois do build; no de teste, `node scripts/check-svg.mjs dist-fixtures`; reprova tag que fecha o `svg`) |
| Tempo até a math      | `node scripts/measure-katex-fonts.mjs dist-fixtures /blog/fixture-formulas/` (depois do build; Slow 4G aplicado, mediana de 5; fora do CI, para a tarefa que medir um arquivo do KaTeX a mais) |


Sempre `pnpm`, nunca `npm` ou `yarn`. Sempre `uv run`, nunca `python` ou `pip` direto.

## Mapa

O que se acha listando as pastas não está aqui: só o lugar do que não é óbvio e o que não existe.

```text
specs/spikes/           só o que uma regra atual manda ler; o histórico está no git e nos PRs
src/site.config.ts      título, URL (SITE_URL) e autor
src/content/posts/<slug>/  cada post é uma pasta: index.md(x), capa, figs/, data/, notebooks/
src/lib/viz/            geometria pura da viz, fora dos componentes
src/lib/ui-classes.ts   classes que mais de um componente usa
src/integrations/       headers.ts gera o dist/_headers (a CSP, na regra /*); pagefind.ts indexa a busca no fim do build
src/pages/api/catalogo.json.ts  catálogo dos posts para o Worker; o público recebe 404
src/styles/shiki/       os temas do código (pk-claro.json, pk-escuro.json)
giscus.json             origens que podem embutir as discussões dos comentários
scripts/lib/            funções puras dos scripts, fora de src/ (que o Tailwind lê); o teste unitário importa daqui
tests/api/              Playwright contra o wrangler dev com o D1 local (playwright.api.config.ts, job api)
tests/e2e/page-helpers.ts  helper que mais de um spec usa (abrir a página, fonte, cor do token, mock dos votos, data), e não copiado no spec
```

Não existem: collection de autores, `icon-192.png` e `icon-512.png`, `src/components/marimo/pk.css` (o molab não aplica o `css_file` do caderno).



## Convenções

- **Commits:** Conventional Commits citando o requisito, ex.: `feat(post): lateral do cabeçalho com o título ao rolar [RF-04]`.
- **Branches:** `main` é produção; toda mudança entra por PR com preview.
- **Complexidade:** o `eslint.config.js` reprova, em `src/`, `worker/` e `scripts/lib/`, função com complexidade acima de 15, mais de 30 instruções, profundidade acima de 4, mais de 90 linhas ou mais de 5 parâmetros. Passou, divida a função; exceção só com `eslint-disable-next-line <regra> -- <motivo>` (hoje, `svgBreakouts` e `checkDataDir`). O nível superior de um `<script>` de `.astro` escapa das regras: o script de componente fica em funções.
- **Componentes:** `.astro` para tudo que é estático; `.svelte` só quando houver estado no cliente. Hidratação padrão `client:visible`; `client:load` exige justificativa no PR. Exceção: em `src/components/viz/`, sem `client:*` é figura estática (0 JS); com `client:visible` é explorável.
- **Conteúdo:** as páginas acessam posts só por `getPublishedPosts()`, nunca por `getCollection('posts')` direto (é o que esconde rascunhos quando `SHOW_DRAFTS` não é `true`); o ESLint reprova importar `getCollection`, `getEntry` ou `getEntries` de `astro:content` fora de `src/lib/getPublishedPosts.ts`. Editar a Comece aqui é mudar só o MDX, e a página de inscrição confirmada, só `src/content/inscricao-confirmada.mdx` (título no frontmatter, texto e links no corpo). Teste de funcionalidade abre uma fixture, pelos literais de `tests/e2e/fixtures.ts`, nunca um post publicado; um laço sobre os posts publicados só confere o que vale para qualquer post (RNF-14).
- **Slug:** é o `id` da entrada, gerado pelo `generateId` do loader (nome da pasta). Não recalcule slug nas páginas.
- **Nomes:** identificadores de código em inglês; texto visível e rotas em pt-BR (`/blog/`, `/artigos/`, `/prototipos/`, `/mais-votados/`, `/comece-aqui/`, `/inscricao-confirmada/`, `/tags/[tag]`). A exceção fixada na SPEC é `/blog/[slug]`. `/tipos/` e `/page/[n]` não existem.
- **Alias:** `~/` aponta para `src/`.
- **Dados de gráfico:** importados de JSON/CSV da pasta do post no arquivo da figura (`figs/<Nome>.astro`), como na skill `post-figura`; nada de `fetch` em runtime. Datas chegam como string ISO e o componente converte. Dado que pede cálculo sai do `data/build.py` do post, rodado por `uv run scripts/build-data.py <pasta do post>`: entradas em `data/raw/`, saídas e `data.lock` em `data/`; mudou a entrada ou o `build.py`, rode de novo (SPEC §8). Dependência do `build.py` fica no bloco PEP 723 dele, com o `build.py.lock` do `uv lock --script` commitado (SPEC §9).
- **Cadernos:** complemento opcional de qualquer post: o `.py` fica em `notebooks/` na pasta do post, e o componente `Notebook`, no MDX, leva ao molab (`/wasm` por padrão; com `gpu`, a prévia estática, de onde o leitor com conta no molab roda no servidor). O blog não exporta nem hospeda caderno, e um post com caderno é `.mdx`. Detalhes na SPEC §6 e §7.
- **Cores:** só a lista fechada do CSS global: `surface`, `sheet`, `ink`, `muted`, `pencil`, `line`, `accent`, `highlight`, `success`, `grid`, `grid-strong`. O `success` (o verdete da BRAND) é só do card de sucesso da newsletter. Sem nome paralelo `--papel` / `--prussia`. A classe `.palette-inverse` do `global.css` aplica a um bloco os neutros do tema oposto (card da newsletter), sem token novo. Sem `dark:` e sem `@custom-variant dark`. Hex de desenho só em `src/assets/brand/`. As variáveis de `src/styles/global.css` e os JSON do Shiki também carregam hex, porque são a definição da paleta e o tema não lê variável CSS; componente, página e layout não; o `tests/unit/color-tokens.test.ts` varre os `.astro` de `src/layouts/`, `src/pages/` e `src/components/` (e os `.svelte` da `viz`).
- **Ícones:** import default do `.svg` como componente Astro. Animação no CSS global. Versão parada em lista. `prefers-reduced-motion`. O aceno da saudação fica no fim do `h1`, depois do ponto, e leva `aria-hidden`.
- **CLAUDE.md aninhados:** marimo recebe as seções 9.6–9.7 e o que a T-97 ensinou (`specs/spikes/T-97-molab.md`); viz recebe a seção 9.8.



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
  - O content layer guarda o HTML renderizado dos `.md` e só renderiza de novo quando o arquivo muda; o `.mdx` passa pelo Vite e é recompilado. Depois de mudar uma dependência do pipeline de Markdown (`remark-*`, `rehype-*`, `katex`), rode `pnpm build --force` antes de testar ou medir. O CI não guarda cache.
- **Zod 4:** `z.url()`, não `z.string().url()`; `{ error: '...' }`, não `{ message: '...' }`; `z.strictObject()` em vez de `.strict()`.
- **TypeScript:** fica em 6.x. O 7 ainda quebra `astro check` e `typescript-eslint` (peers `^5 || ^6`). Só subir quando os dois suportarem; confira os peers antes. O `tsconfig.json` não tem `baseUrl` (depreciado no 6, sem efeito no 7): o `paths` começa com `./` e resolve a partir do arquivo.
- **Svelte 5:** runes (`$props()`, `$state`, `$derived`, `$effect`). Eventos como atributo (`onclick`), não `on:click`. Nada de `export let`, `createEventDispatcher` ou stores para estado local. `lang="ts"` só com recursos de tipo, sem `enum`; o projeto não tem `svelte.config.js`. O `astro check` não confere tipos dentro do `.svelte`; quem confere é o `pnpm check:svelte`, que roda depois do `astro check` porque precisa do `.astro/types.d.ts`. O `astro-island` tem `display: contents` e não tem caixa: em teste, role até a figura ou meça a figura, nunca o island.
- **D3 v7:** módulos avulsos, nunca o pacote `d3`, e o DOM é do Svelte (SPEC §8, `src/components/viz/CLAUDE.md`). Nenhum `d3-*` está instalado hoje; o primeiro entra pela lista da SPEC §9.
- **Cloudflare:** o site roda em **Workers com Static Assets**. Não é Pages: nada de `wrangler pages deploy` nem `@astrojs/cloudflare` (o site é estático, sem adapter). O `.dev.vars` está no `.gitignore`. `VOTES_WRITE` nunca entra no nível de cima do `wrangler.jsonc`: no `wrangler dev`, o custom domain reescreve o pedido local para `http://pedroknoll.com`, e só `VOTES_WRITE=local` aceita essa escrita. Comando do Wrangler que publica ou migra pede o alvo: `--env=""` para a produção, `--env preview` para o preview. O Worker de `/api/*`, o preview (`env.preview`), os tokens e o `VOTE_IP_SALT` estão na SPEC §10 e no ADR-04.
- **Modo inline:** fora do projeto; não instale `@marimo-team/mdx-marimo`.
- **marimo:** o caderno roda no molab, e o que ele aceita (a versão, os dados com `mo.notebook_dir()`, o `css_file`, o branch com `/`, os pacotes no `/wasm`, o ruff dos cadernos) está no `src/components/marimo/CLAUDE.md`. O marimo do grupo `dev` (`uv.lock`) é o 0.25.2, a versão do molab em 16/11/2026: o `marimo check` local confere o que o leitor roda. Sem arquivo, o `marimo check` varre a pasta atual e reprova o `data/build.py`; um caminho que não existe passa com 0 e sem aviso; no zsh, um glob sem caderno aborta o comando.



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
- [ ] `ROADMAP.md`: a linha da tarefa apagada, e o que a próxima precisa saber no CLAUDE.md ou na SPEC.

Tarefa completa, além da leve:

- [ ] Testes do nível adequado escritos, vistos falhando antes e passando depois (spikes e infra: prova pelo doc de spike ou pela saída do pipeline).
- [ ] `SPEC.md` atualizado se o comportamento mudou.