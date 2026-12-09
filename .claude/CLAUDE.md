Blog técnico estático no estilo do Hugging Face Blog: Astro 7 gera o HTML, a Cloudflare serve os arquivos e, só em `/api/*`, um Worker com D1, o caderno marimo de um post abre no molab, e Python só roda na máquina do autor (dados dos posts). Autor único, conteúdo em pt-BR na raiz e em inglês sob `/en/`.

- **O quê:** `specs/SPEC.md` é a fonte de verdade. Requisitos têm IDs (`RF-xx`, `RNF-xx`, `ADR-xx`).
- **Identidade:** `specs/BRAND.md` (nome, símbolo, cores, tipografia, ícones, voz), só a seção citada pela tarefa. Os componentes do site, com a forma de cada um, estão na SPEC.
- **Em que ordem:** `specs/ROADMAP.md` tem a fila das tarefas abertas (`T-xx`), com as dependências e o status.
- **Como:** este arquivo (`.claude/CLAUDE.md`) e o resto da pasta `.claude/`, abaixo.

## A pasta `.claude/`

Cada instrução fica num lugar só, o mais estreito que a alcança:

| Vale para | Onde |
| --- | --- |
| Todo o repositório | Este arquivo |
| Uma pasta | `CLAUDE.md` aninhado (`src/components/viz/`, `src/components/marimo/`), que complementa este e prevalece no que for mais específico |
| Uma área que cruza pastas (fontes, CSP, Cloudflare…) | Uma regra em `rules/`, com os arquivos da área no `paths:` |
| Um procedimento com passos | Uma skill em `skills/` |

- **Regras:** uma área por arquivo, em lista curta; o porquê de uma regra fica nela quando evita um erro, e o histórico fica no PR. Uma regra não repete este arquivo, a SPEC nem um valor que está no código (versão, medida, parâmetro): aponta para o lugar, ou o motivo vai em comentário ao lado do valor.
- **`settings.json`:** as permissões e a atribuição de commit e PR. O `settings.local.json` é da máquina e fica fora do git.

## Trilhas

Toda mudança entra por uma de três trilhas. Na dúvida, a completa.

| Trilha | Quando | Branch | Prova | ROADMAP |
| --- | --- | --- | --- | --- |
| **Post** | Só arquivos dentro de `src/content/posts/<slug>/` | `post/<slug>` | CI verde e preview olhado a 360 px e no desktop | Não entra: sem ID |
| **Tarefa leve** | Docs, dependência da lista da SPEC §9, correção sem mudança de comportamento | `t-XX-descricao-curta` | CI verde; plano de uma linha e a saída que prova, no PR | A linha da tarefa sai |
| **Tarefa completa** | Comportamento novo (RF ou RNF), infraestrutura, budget, CSP, schema | `t-XX-descricao-curta` | Os passos da skill `/tarefa` | A linha da tarefa sai |

Um post que precisa mudar algo fora da pasta dele não é post: a mudança vira tarefa, e o post espera (RNF-14). As pastas `fixture-*` de `src/content/posts/` são fixtures de teste, não posts: mudar uma é tarefa. O detalhe de uma tarefa (o que foi medido, tentado e descartado) fica na descrição do PR; o que a próxima tarefa precisa saber e não está óbvio no código vai para o CLAUDE.md, para uma regra de `.claude/rules/`, para uma skill ou para a SPEC. Para abrir, planejar e fechar uma tarefa do ROADMAP, a skill `/tarefa` traz os passos.

## Comandos

| Para                   | Comando                                                                        |
| ---------------------- | ------------------------------------------------------------------------------ |
| Servidor de dev        | `pnpm dev` (localhost:4321; sem o índice da busca)                             |
| Rodar como em produção | `pnpm build && pnpm exec wrangler d1 migrations apply blog-votes --local && pnpm exec wrangler dev` (localhost:8787) |
| Build completo         | `pnpm build` (Astro; o Pagefind indexa no fim)                                 |
| Build com rascunhos    | `SHOW_DRAFTS=true pnpm build`                                                  |
| Build de teste         | `SHOW_FIXTURES=true pnpm build` (o de produção mais as fixtures `fixture-*`; no CI, `--outDir dist-fixtures`) |
| Lint e tipos           | `pnpm lint` · `pnpm astro check` · `pnpm check:svelte` · `pnpm check:worker` · `uv run ruff check` |
| Cadernos               | `uv run marimo check --strict src/content/posts/*/notebooks/*.py` (o do job `lint`; um caderno: `uv run marimo check --strict <arquivo.py>`). Sem arquivo, o `marimo check` varre a pasta atual e reprova o `data/build.py`; um caminho que não existe passa com 0 e sem aviso; no zsh, um glob sem caderno aborta o comando |
| Testes unitários       | `pnpm vitest run`                                                              |
| Testes E2E             | `pnpm playwright test` (contra `astro preview` do build de teste; local, o webServer roda `SHOW_FIXTURES=true pnpm build`; de dentro de um agente, `env -u AI_AGENT -u CLAUDECODE -u CLAUDE_CODE_ENTRYPOINT pnpm playwright test`, porque o `astro preview` que detecta agente vai para segundo plano e o webServer acusa saída precoce) |
| Testes de API          | `SHOW_FIXTURES=true pnpm build && pnpm exec playwright test -c playwright.api.config.ts` (`tests/api/`, contra o `wrangler dev` com um D1 local zerado a cada execução; no CI, o job `api` usa o `dist-fixtures`) |
| Dados pré-calculados   | `uv run scripts/build-data.py <pasta do post>` (na máquina do autor; roda o `data/build.py` do post e grava o lock; sem argumento, todos) |
| Lighthouse             | `pnpm exec lhci autorun` (depois do `pnpm build`; mede a home e a amostra de posts do modo `sample`, o padrão; com `LIGHTHOUSE_MODE=all`, todos os posts, como o passe semanal) |
| Figuras no `dist/`     | `pnpm check:svg` (depois do build; no de teste, `node scripts/check-svg.mjs dist-fixtures`; reprova tag que fecha o `svg`) |
| Tempo até a math      | `node scripts/measure-katex-fonts.mjs dist-fixtures /blog/fixture-formulas/` (depois do build; Slow 4G aplicado, mediana de 5; fora do CI, para a tarefa que medir um arquivo do KaTeX a mais) |

## Convenções

- **Commits:** Conventional Commits citando o requisito, ex.: `feat(post): lateral do cabeçalho com o título ao rolar [RF-04]`.
- **Complexidade:** o `eslint.config.js` limita o tamanho e a complexidade de cada função em `src/`, `worker/` e `scripts/lib/`. Passou, divida a função; exceção só com `eslint-disable-next-line <regra> -- <motivo>`. O nível superior de um `<script>` de `.astro` escapa das regras: o script de componente fica em funções. Função pura de script fica em `scripts/lib/`, fora de `src/` (que o Tailwind lê), e o teste unitário importa de lá.
- **Componentes:** `.astro` para tudo que é estático; `.svelte` só quando houver estado no cliente. Hidratação padrão `client:visible`; `client:load` exige justificativa no PR. Exceção: em `src/components/viz/`, sem `client:*` é figura estática (0 JS); com `client:visible` é explorável. Classe que mais de um componente usa fica em `src/lib/ui-classes.ts`, e não repetida.
- **Conteúdo:** as páginas acessam posts só por `getPublishedPosts()`, nunca por `getCollection('posts')` direto (é o que esconde rascunhos quando `SHOW_DRAFTS` não é `true`); o ESLint reprova importar `getCollection`, `getEntry` ou `getEntries` de `astro:content` fora de `src/lib/getPublishedPosts.ts`. O inglês de um post é o `index.en.md(x)` da pasta dele, na collection `translations`; `getPublishedPosts("en")` devolve a entrada da tradução com os campos do original por baixo, o `renderPost()` renderiza o post de qualquer dos dois idiomas, e o par (o que quebra o build fora do Zod) está em `src/lib/translations.ts`. A Comece aqui e a página de inscrição confirmada são `.astro` em `src/pages/` e em `src/pages/en/`, com o texto na própria página: `src/content/` só tem os posts. O id do formulário do Kit de cada idioma fica em `site.newsletter.formIds`, fora de `src/lib/newsletter.ts`, que o `headers.ts` roda no Node. Teste de funcionalidade abre uma fixture, pelos literais de `tests/e2e/fixtures.ts`, nunca um post publicado, e acha o texto da interface pelos literais de `tests/e2e/literals.ts`; um laço sobre os posts publicados só confere o que vale para qualquer post (RNF-14). Helper que mais de um spec usa (abrir a página, família da fonte, cor do token, mock dos votos, data, axe, tema escuro, caixa, proporção e rótulo da figura) fica em `tests/e2e/page-helpers.ts`, e não copiado no spec; os posts e as tags do disco, em `tests/e2e/disk-posts.ts`, sem abrir cada post. Não há collection de autores: o autor está em `src/site.config.ts`.
- **Idioma e texto da interface:** componente, página e lib não têm literal de interface: o texto vem do dicionário de `src/i18n/`, e o idioma, de `toLocale(Astro.currentLocale)`. No `.astro`, `useTranslations(locale)`; o `lang`, o `og:locale`, o RSS e o giscus, de `LOCALE_META`. O texto que roda no navegador fica no `common.*.ts`, que o script lê com `commonStrings(documentLocale())` (o `<html lang>`), sem importar `~/i18n`, que levaria o dicionário inteiro ao JS da página; lib que um script importa recebe o rótulo ou o `locale` por parâmetro, sem importar `~/i18n`. O script da busca não importa nada de `src/i18n/`, para continuar inline no HTML. Cada idioma tem o dicionário inteiro (`Record<Locale, …>`, sem fallback), e o inglês segue a BRAND §10. As rotas saem de `src/lib/routes.ts`, o mapa dos segmentos (`/artigos/` ↔ `/en/articles/`), sem caminho escrito à mão. O corpo de cada página fica em `src/components/pages/`, e o arquivo de rota do pt-BR e o de `src/pages/en/` só o chamam; o `getStaticPaths` de cada idioma está em `src/lib/page-paths.ts`, com o `alternate` (o par no outro idioma, quando existe) que o seletor do header usa; no `BaseLayout`, o mesmo `alternate` dá o `hreflang` e o `og:locale:alternate` (RF-12), e página sem par não o passa. As rotas de arquivo dos dois idiomas (o RSS e a OG) só chamam `src/lib/feed.ts` e `src/lib/og-route.ts`; o sitemap junta os pares em `src/lib/sitemap.ts`. Um island da `viz/` recebe o `locale` por prop, e o texto de uma figura de `figs/` sai do `byLocale` (`src/i18n/locales.ts`). A 404 em inglês sai em `en/404.html` pela integração `src/integrations/not-found.ts`. A busca tem um índice por idioma, que o Pagefind separa pelo `<html lang>` (sem `forceLanguage`); `src/integrations/pagefind.ts` confere as páginas de cada idioma contra os posts da pasta `pagePath("blog", locale)` e reprova idioma que o site não tem. Mensagem de erro de build fica em pt-BR, fora do dicionário.
- **Slug:** é o `id` da entrada, gerado pelo `generateId` do loader (nome da pasta), o mesmo no original e no `index.en.md(x)`. Não recalcule slug nas páginas.
- **Nomes:** identificadores de código em inglês; texto visível e rotas em pt-BR (`/blog/`, `/artigos/`, `/prototipos/`, `/mais-votados/`, `/comece-aqui/`, `/inscricao-confirmada/`, `/tags/[tag]`). A exceção fixada na SPEC é `/blog/[slug]`. Em inglês, sob `/en/`: `/en/blog/`, `/en/articles/`, `/en/prototypes/`, `/en/most-voted/`, `/en/start-here/`, `/en/subscription-confirmed/`, `/en/tags/[tag]` e `/en/404.html`, com o mesmo slug do pt-BR em `/en/blog/[slug]`. `/tipos/` e `/page/[n]` não existem.
- **Alias:** `~/` aponta para `src/`.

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
  - O content layer guarda o HTML renderizado dos `.md` e só renderiza de novo quando o arquivo muda; o `.mdx` passa pelo Vite e é recompilado. Depois de mudar uma dependência do pipeline de Markdown (`remark-*`, `rehype-*`, `katex`), rode `pnpm build --force` antes de testar ou medir. Um arquivo renomeado com o mesmo conteúdo e o mesmo `id` também fica com o `filePath` antigo até o `--force`. O CI não guarda cache.
- **Zod 4:** `z.url()`, não `z.string().url()`; `{ error: '...' }`, não `{ message: '...' }`; `z.strictObject()` em vez de `.strict()`.
- **TypeScript:** fica em 6.x. O 7 ainda quebra `astro check` e `typescript-eslint` (peers até o 6: `^5 || ^6` e `<6.1.0`). Só subir quando os dois suportarem; confira os peers antes. O `tsconfig.json` não tem `baseUrl` (depreciado no 6, sem efeito no 7): o `paths` começa com `./` e resolve a partir do arquivo.
- **Svelte 5:** runes (`$props()`, `$state`, `$derived`, `$effect`). Eventos como atributo (`onclick`), não `on:click`. Nada de `export let`, `createEventDispatcher` ou stores para estado local. `lang="ts"` só com recursos de tipo, sem `enum`; o projeto não tem `svelte.config.js`. O `astro check` não confere tipos dentro do `.svelte`; quem confere é o `pnpm check:svelte`, que roda depois do `astro check` porque precisa do `.astro/types.d.ts`. O `astro-island` tem `display: contents` e não tem caixa: em teste, role até a figura ou meça a figura, nunca o island.
- **marimo:** o do grupo `dev` (`uv.lock`) é o 0.25.2, a versão do molab em 16/11/2026: o `marimo check` local confere o que o leitor roda.

## Pare e pergunte

Não faça sem pedido explícito:

- Mudar uma decisão da SPEC §5 (ADRs) ou um requisito. Proponha a mudança no PR e espere.
- Relaxar um budget (Lighthouse, `check:js`), a CSP ou um teste. Teste errado é motivo para parar, não para editar o teste.
- Adicionar dependência (npm ou Python) **fora da lista pré-aprovada da SPEC §9**. As da lista podem ser instaladas na versão estável atual.
- Subir a versão maior de Astro, Svelte, Tailwind, Zod ou marimo.
- Fazer deploy de produção. Produção só sai pelo CI, no merge em `main`.
- Editar à mão `dist/`, o `data.lock` ou as saídas em `data/` de um post: são gerados. As entradas em `data/raw/` e o `data/build.py` são do autor.
- Dar push direto em `main` ou force-push.

O `.claude/settings.json` nega o que dá para casar desta lista: force-push, push para `main`, deploy de produção pelo Wrangler, editar `dist/`, o `data.lock` e as saídas JSON e CSV em `data/`. A negação pega o comando que o agente costuma escrever, e não toda forma de fazer o mesmo (outra ordem de flags, um script); por isso a lista fica.

## Definition of Done

Todas as trilhas:

- [ ] Lint, tipos, testes e budgets verdes no CI.
- [ ] Preview revisado em mobile (360 px) e desktop, menos na tarefa leve só de docs.

Post, além disso:

- [ ] Nenhum arquivo fora de `src/content/posts/<slug>/` no diff.

Tarefa leve, além do comum:

- [ ] Requisitos citados no PR e na mensagem de commit.
- [ ] `ROADMAP.md`: a linha da tarefa apagada, e o que a próxima precisa saber no lugar que as Trilhas indicam.

Tarefa completa, além da leve:

- [ ] Testes do nível adequado escritos, vistos falhando antes e passando depois (spikes e infra: prova pelo relatório do spike no PR ou pela saída do pipeline).
- [ ] `SPEC.md` atualizado se o comportamento mudou.
