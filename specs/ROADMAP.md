# Roadmap

A ordem de implementação do blog. O **quê** está em `SPEC.md`; aqui ficam as tarefas, as dependências entre elas, os gates e o status. Este arquivo muda a cada PR; a spec muda raramente.

## Como usar

1. Pegue a primeira tarefa `pendente` cujas dependências estejam todas `concluída`. Uma fase só começa depois que o gate da anterior estiver `aprovado`, salvo quando a coluna Depende de cita um gate anterior.
2. Marque-a `em andamento` no primeiro commit do PR. Branch: `t-XX-descricao-curta`.
3. Leia só as seções da SPEC ligadas aos requisitos citados na tarefa.
4. Ao fechar o PR, marque `concluída` e acrescente a entrada no [Registro de handoff](#registro-de-handoff), no mesmo PR: 1 linha na tarefa leve, até 3 na completa (AGENTS.md, Trilhas). O detalhe da tarefa fica na descrição do PR.
5. Se a tarefa revelar trabalho novo, adicione uma tarefa nova com o próximo ID livre; não amplie a tarefa atual.
6. O PR que cumpre o último critério de um gate também muda a linha **Status do gate** para `aprovado (AAAA-MM-DD)`.
7. Quando uma fase não tiver tarefa aberta, a linha de cada tarefa fechada dela vai, sem mudança, para `specs/arquivo/`, como na T-107 e na T-139; a entrada de handoff fica no [Registro de handoff](#registro-de-handoff) enquanto uma tarefa aberta depender dela.
8. A revisão da SPEC feita por uma tarefa fica no handoff e no PR, e não no topo da SPEC, desde a T-146. Uma decisão nova do autor entra numa linha da tabela "Decisões" da §2 e muda o requisito no mesmo PR.

Posts não são tarefas e não entram aqui: seguem a trilha Post do AGENTS.md (RNF-14).

Status de tarefa: `pendente`, `em andamento`, `concluída`, `bloqueada (motivo)`, `cancelada (motivo)`. Status de gate: `pendente`, `aprovado (data)`.

```mermaid
flowchart LR
  F0["Fase 0<br/>Fundação e spikes<br/>~1 semana"] --> G0{"Gate 0"}
  G0 --> F1["Fase 1<br/>Blog core<br/>~2 semanas"] --> G1{"Gate 1"}
  G1 --> F2a["Fase 2a<br/>Storytelling visual"] --> G2a{"Gate 2a"}
  G2a --> F2b["Fase 2b<br/>Base para conteúdo"] --> G2b{"Gate 2b"}
  G2b --> F2c["Fase 2c<br/>Cadernos marimo"] --> G2c{"Gate 2c"}
  G2c --> F3["Fase 3<br/>Lançamento"] --> G3{"Gate 3<br/>lançamento"}
  G3 -.-> F4["Fase 4<br/>Pós-lançamento"]
  F1 -.-> F1b["Fase 1b<br/>Identidade<br/>sem gate"]

```

## Resumo dos gates

As Fases 0 a 3 estão fechadas, com todas as tarefas `concluída` ou `cancelada`. As tabelas, os critérios de cada gate e as notas das fases estão em [`specs/arquivo/roadmap-fases-0-a-3.md`](arquivo/roadmap-fases-0-a-3.md), e o handoff das tarefas, nos arquivos `handoff-*` da mesma pasta. A Fase 4, sem gate, fechou com a T-138: a tabela e as notas dela estão em [`specs/arquivo/roadmap-fase-4.md`](arquivo/roadmap-fase-4.md).

| Fase | Nome | Gate |
| --- | --- | --- |
| 0 | Fundação e spikes | aprovado (2026-10-15) |
| 1 | Blog core | aprovado (2026-10-26) |
| 1b | Identidade | sem gate |
| 2a | Storytelling visual | aprovado (2026-11-10) |
| 2b | Base para conteúdo | aprovado (2026-11-14) |
| 2c | Cadernos marimo | aprovado (2026-11-16) |
| 3 | Lançamento | aprovado (2026-11-18) |
| 4 | Pós-lançamento | sem gate |

## Próxima fase

Sem ordem entre elas: a T-30 se fizer sentido, e a T-137 pelo gatilho dela.

| ID | Tarefa | Requisitos | Depende de | Status |
| --- | --- | --- | --- | --- |
| T-30 | i18n, se fizer sentido | P5 | Gate 3 | pendente |
| T-137 | Lighthouse por amostra numa mudança do site. Desde a T-86, um PR só com post mede a home e esse post, mas um PR que mexe fora das pastas de post (modo `full`) mede a home e cada post publicado, com 5 execuções por URL. Na T-86, com 2 posts, o passo `Lighthouse` levou de 2 min 39 s a 2 min 44 s, e o job, de 3 min 14 s a 3 min 22 s. Pela estimativa da T-77 (~11,5 s por execução, ~55 s por URL), o job passa de 10 min perto do 9º ou 10º post e chega ao `timeout-minutes: 15` perto do 14º. Dividir as URLs entre jobs paralelos só adia o problema: com 100 posts, são ~90 min de Lighthouse por PR, o plano gratuito do GitHub roda 20 jobs ao mesmo tempo, e cada URL a mais é mais uma chance de vermelho por ruído. Direção (proposta de 27/11/2026): no modo `full`, medir a home, as fixtures e uma amostra de posts reais escolhida pelo build a partir do que cada post tem (math, figuras, caderno, o maior), sem URL escrita à mão. Cada post continua medido inteiro quando muda (modo `posts`), e o passe com todos os posts vai para um job agendado, semanal, fora do caminho do PR e do deploy. Ao disparar, medir de novo o custo por URL antes de fixar o tamanho da amostra. Muda o RNF-01 e o RNF-14, que hoje medem todos os posts no modo `full`: a mudança é proposta no PR e espera o autor (AGENTS.md, Pare e pergunte). Plano B, se o autor mantiver todos os posts no `full`: dividir as URLs entre jobs paralelos, com um job final `lighthouse` para o check exigido do ruleset. Gatilho: o job `lighthouse` no modo `full` passar de 10 min. Mudança de CI | RNF-01, RNF-14 | T-86 | pendente |
| T-139 | Arquivar as tarefas fechadas do ROADMAP: a linha de cada tarefa fechada de uma fase sem tarefa aberta vai para `specs/arquivo/`, como na T-107, e o handoff fica enquanto uma tarefa aberta depender dele; a regra entra no "Como usar". Tarefa leve, só docs; prova: o texto movido sai igual. Fora: a SPEC | RNF-12 | T-107 | concluída |
| T-140 | Preview isolado da produção: o preview dos PRs vira o Worker `blog-preview` (`env.preview` do `wrangler.jsonc`), com o D1 `blog-votes-preview` e um sal próprios, e o voto grava ali; o job `preview` usa um token que só alcança esse Worker; o `deploy` roda no GitHub Environment `production`, o único com o token de produção, e o sal de produção fica só no Worker `blog`; o Worker `blog` fica sem Version URL. Tarefa completa; prova: o CI verde e um voto no preview que não muda a contagem de produção. Fora: os comentários do preview, que seguem na mesma discussão (RF-19) | ADR-04, RF-25, RNF-11, §10 | — | concluída |
| T-141 | Retenção do registro de votos: o RNF-11 registra que o hash do voto fica guardado sem prazo e que o `VOTE_IP_SALT` não é trocado, para o RF-25 seguir valendo como um voto por par. Só SPEC, sem mudança de código | RNF-11, RF-25 | — | concluída |
| T-142 | Limites dos votos no Worker: o teto diário de 20 votos novos passa a contar a rede (o prefixo /48 do IPv6 ou o IPv4 inteiro), e cada /64 continua valendo um voto por post; o hash passa a HMAC-SHA-256 sobre a chave do IP em grupos hex; o GET lê um total por post (`vote_totals`, migração 0002); o POST recusa sem ler o corpo sem `Content-Length` ou acima de 1 KB. Tarefa completa; prova: os testes unitários (agora sobre o SQLite do Node, com as migrações reais) e de API. Fora: Turnstile, regra no painel, teto para o IPv4 por /24 e cache da API | RF-25, RNF-10, RNF-11 | T-141 | concluída |
| T-143 | Avisos do `pnpm audit` nas ferramentas de dev: o `pnpm audit` termina sem aviso. Sobem o `eslint`, o `typescript-eslint` e o `eslint-plugin-astro` na faixa atual, e o `cross-spawn` e o `proxy-agent` por `pnpm update`; o `glob` do `linkinator` e o `ws` do `miniflare` entram por `overrides`. Tarefa leve; prova: o `pnpm audit` limpo e o CI verde. Fora: versão maior de qualquer ferramenta e subir o `wrangler` | §9 | — | concluída |
| T-145 | Skills e AGENTS consistentes: o destaque das figuras em `highlight` na skill `post-figura` e no exemplo da SPEC §8; a skill `post-prosa` com o teto atual do KaTeX; o `src/data/tags.ts` sai da SPEC §6 e da skill `novo-post`; os dois AGENTS e a skill dizem o mesmo lugar para os dados da figura. Tarefa leve, só docs; prova: o CI verde | RF-09, §6, §8, §9 | — | concluída |
| T-146 | Arquivar o histórico da SPEC: as revisões do topo, de 18/11 a 02/12/2026, e o texto das decisões Q1 a Q24 vão sem mudança para `specs/arquivo/`; a §2 fica com as premissas e uma linha por decisão, com o estado; a regra entra no "Como usar" e no AGENTS. Tarefa leve, só docs; prova: o texto movido sai igual (`diff` no PR) e o CI verde | RNF-12 | — | concluída |
| T-147 | A SPEC aponta o mapa e os níveis de teste reais: a árvore de pastas e a lista da marca saem da §9, que aponta o "Mapa" do AGENTS; a §11 lista os níveis Unit, Caderno, E2E, API e Artefato; o cenário e o teste da CSP passam a "CSP única, regra /*" e "toda página". Tarefa leve, docs e o nome de um teste; prova: o CI verde | RNF-06, RNF-07, §9, §11 | T-146 | concluída |
| T-148 | As armadilhas do AGENTS apontam as fontes: os itens "CSP e `_headers`", "Cloudflare", "marimo" e "D3 v7" ficam com as regras de trabalho e de teste próprias e apontam a SPEC §8 e §10, o RNF-06, o ADR-04 e os AGENTS do marimo e da viz; a SPEC §8 diz que os dados da figura se importam no `figs/<Nome>.astro`. Tarefa leve, só docs; prova: cada frase que sai tem a linha da fonte no PR, e o CI verde | RNF-06, RF-09, §8, §10 | T-147 | concluída |
| T-149 | Paleta da imagem OG: a grade da ficha OG (`og-ficha.ts`) passa à tinta da BRAND §4, como a do site; um teste unitário confere que o `OG_COLORS` e os neutros do `.palette-inverse` repetem os valores do `global.css`. Tarefa leve; prova: o teste novo falha antes da correção, e o CI verde. Fora: gerar as cópias da paleta a partir de uma fonte só | RF-16, BRAND §4, §11 | — | concluída |
| T-150 | Helpers dos testes E2E: abrir a página, família da fonte, cor do token, mock dos votos, data e larguras saem das cópias nos specs para `tests/e2e/page-helpers.ts`; o `spec-11` lê o disco pelo `disk-posts.ts`; as fixtures têm `slug`, com o `href` derivado dele, e os mocks usam esse slug, sem os posts publicados; as esperas fixas viram esperas de estado; o C1 tem o nome do que prova; saem dois exports sem uso do `site-literals.ts`. Tarefa leve, só testes e uma linha no AGENTS; prova: E2E e API verdes. Fora: mudar asserção ou budget | RNF-14, RF-11 | — | concluída |
| T-151 | Um módulo dono dos votos no cliente: `src/lib/votes-dom.ts` declara os atributos dos itens e dos votos e preenche o NOVO e os votos dos itens, pelo `data-slug` do `<article>` do `Card`; o `Card` fica sem `<script>`, e quem monta a lista põe o `VoteItems`; o `CatalogEntry` do `votes-catalog` serve ao `ranking`; o plural do voto (`votes-format.ts`), o GET memorizado e o POST (`votes-client.ts`) e os textos do item do ranking (`rankItemText`, com teste unitário sem DOM) são compartilhados; o script do `PostVote` vira funções. Tarefa leve, sem mudança de comportamento; prova: unitários, E2E e API verdes. Fora: validar o catálogo no cliente | RF-25, RF-01, RF-02, RF-18 | — | concluída |
| T-152 | Guarda de complexidade no ESLint: em `src/**` e `worker/**`, como `error`, `complexity` 15, `max-statements` 30, `max-depth` 4, `max-lines-per-function` 90 (sem linhas vazias e comentários) e `max-params` 5; o `svgBreakouts` e o `checkDataDir` ficam como exceção, por `eslint-disable-next-line` com motivo; o `countPageJs` e o `handleVotes` se dividem em funções, sem mudar comportamento. Tarefa leve; prova: o `pnpm lint` reprova as 4 funções antes e passa depois, com unitários e API verdes. Fora: o nível superior de um `<script>` de `.astro`, que a regra não mede | RNF-12, RNF-02, RF-25 | T-151 | concluída |
| T-153 | Guardas de cor e de acesso à collection: o `color-tokens.test.ts` passa a varrer os `.astro` de `src/pages/`, e o ESLint reprova importar `getCollection`, `getEntry` ou `getEntries` de `astro:content` fora de `src/lib/getPublishedPosts.ts`. Tarefa leve, sem violação hoje; prova: uma página temporária com `bg-[#fff]` e o import direto passa sem as guardas e reprova com elas, e o CI verde. Fora: os `.ts` de `src/pages/` | RF-11, RNF-12 | — | concluída |

## Registro de handoff

Uma entrada por tarefa concluída, escrita por quem a fechou: 1 linha na tarefa leve, até 3 na completa. Diz só o que a próxima tarefa precisa saber e não está óbvio no código; o resto fica na descrição do PR. Se o número do PR ainda não existir quando a entrada for escrita, use o nome do branch.

As entradas das Fases 0 a 3 estão em `specs/arquivo/`, em ordem de fechamento: as 50 escritas até 10/11/2026, da T-01 à T-20, em [`handoff-ate-2026-11-10.md`](arquivo/handoff-ate-2026-11-10.md), e as 29 de 10/11 a 18/11/2026, da T-75 à T-105, em [`handoff-2026-11-10-a-2026-11-18.md`](arquivo/handoff-2026-11-10-a-2026-11-18.md). As 38 da Fase 4, da T-106 à T-138, estão em [`handoff-2026-11-18-a-2026-11-30.md`](arquivo/handoff-2026-11-18-a-2026-11-30.md); a da T-86 fica aqui enquanto a T-137 depender dela.

- **T-86** (2026-11-27, `t-86-lighthouse-so-o-que-mudou`): A pedido do autor, o Lighthouse mede só o que o PR pode ter mudado: o passo `Lighthouse scope` do `build` (`scripts/lighthouse-scope.mjs`, regra em `src/lib/lighthouse-scope.ts`) lê o diff contra `pull_request.base.sha` ou `before`; só pastas de post publicado dão `LIGHTHOUSE_MODE=posts` (home e esses posts, sem fixtures), e qualquer outra coisa, diff vazio ou base não achada dão `full`. As fixtures foram para o job `lighthouse-fixtures`, que sempre roda (no modo `posts`, sem medir) e entra no `needs` do deploy; acrescentar `lighthouse-fixtures` aos checks exigidos do ruleset é ação do autor. Antes, na `main` `532c13c`: job de 6 min 52 s (posts 2 min 39 s, fixtures 3 min 36 s); local, modo `posts` com um post: 10 execuções em 1 min 43 s. O passe `full` ainda cresce com os posts: T-137.
- **T-139** (2026-12-01, `t-139-arquivar-roadmap`): Só docs. A Fase 4 e 38 handoffs foram para `specs/arquivo/` (`roadmap-fase-4.md`, `handoff-2026-11-18-a-2026-11-30.md`), sem mudança (prova por `diff` no PR); o da T-86 fica, pela T-137, e o item 7 do "Como usar" diz quando arquivar.
  Medido: `dist/` de produção com 133 arquivos, as 7 fontes com os mesmos bytes e nomes novos, CSS, JS e índice da busca iguais, o `@font-face` e o preload iguais fora da URL e do sufixo da família, e o `_headers` com a regra nova e outros hashes de `<style>`; trocar os bytes de um arquivo troca o nome, e no `wrangler dev` a fonte responde com uma linha só de `immutable`.
  A home e os posts somam um módulo (`layout.spec.ts`: 6 na home); o `check:js` vai de 5.023 a 5.930 bytes na home e de 7.216 a 8.123 no post com código. Testado de verdade no `wrangler dev`, com o Kit real, sem violação de CSP.
- **T-140** (2026-12-01, `t-140-preview-isolado`): O preview é o Worker `blog-preview` (`env.preview`): D1 `blog-votes-preview`, `VOTE_IP_SALT` próprio (`wrangler secret put --env preview`) e `VOTES_WRITE=preview`, que aceita o POST no `workers.dev` com a Origin do mesmo host. O job `preview` usa o `CLOUDFLARE_PREVIEW_API_TOKEN` (Specified Workers: `blog-preview`, Editor); o `deploy` lê o `CLOUDFLARE_API_TOKEN` do Environment `production`, migra os dois D1 e não envia o sal: confere pelo `wrangler secret list` que o `blog` tem o `VOTE_IP_SALT`.
  Com o `env` no arquivo, comando do Wrangler que publica ou migra leva `--env=""` (produção) ou `--env preview`; o `giscus.json` aceita `…-blog-preview.p-giacometo.workers.dev`, só depois do merge. Uma migração nova chega ao D1 de preview no merge.
- **T-141** (2026-12-02, `t-141-retencao-votos`): Só SPEC: o RNF-11 diz que o hash do voto fica sem prazo e que o sal não é trocado; o código não muda. Trocar o formato do hash (outra chave do IP ou outra primitiva) deixa cada IP votar mais uma vez por post: junte todas as trocas num PR só, com o HMAC-SHA-256 escolhido para a próxima.
- **T-142** (2026-12-02, `t-142-limites-votos`): O teto de 20 votos novos por dia conta o `net_hash` (o /48 do IPv6 ou o IPv4 inteiro); o `ip_hash` (o /64 ou o IPv4) segue sendo o voto por post. Os dois são HMAC-SHA-256 com o `VOTE_IP_SALT` sobre os grupos hex sem `::` (`ipKeys` em `worker/votes.ts`). Com o formato novo, quem votou antes pode votar mais uma vez em cada post; as linhas antigas ficam e entram no total.
  A contagem vem de `vote_totals`, somada pelo Worker quando o `INSERT OR IGNORE` grava (`meta.changes`); o GET não lê a tabela `votes`. O POST exige `Content-Length` de até 1.024 bytes e para de ler no que o header declarou.
  Os testes unitários usam o `node:sqlite` com as migrações de `migrations/`: uma migração nova entra neles sem mudar o falso. A 0002 é compatível com o Worker anterior; o D1 de preview só a recebe no merge, e até lá o voto do preview do PR falha.
- **T-143** (2026-12-02, `t-143-dependencias-dev`): O `pnpm audit` termina sem aviso; os dois `overrides` novos (`linkinator>glob`, `miniflare>ws`) e quando saem estão no `AGENTS.md`, na armadilha do pnpm.
- **T-145** (2026-12-02, `t-145-skills-consistentes`): Os dados da figura se importam no `figs/<Nome>.astro`, nos dois AGENTS e na skill; a página de tag usa só o slug, e um rótulo ou descrição por tag pede tarefa com RF.
- **T-146** (2026-12-02, `t-146-arquivar-spec`): Só docs. A SPEC não tem mais revisões no topo, e a §2 tem uma linha por Q com o estado; o texto delas está em `specs/arquivo/` (`spec-revisoes-2026-11-18-a-2026-12-02.md`, `spec-decisoes-2026-10-06-a-2026-11-25.md`), e o item 8 do "Como usar" diz para onde vai a revisão.
- **T-147** (2026-12-02, `t-147-spec-mapa-testes`): A estrutura do repositório só está no "Mapa" do `AGENTS.md`, e a SPEC §9 aponta para ele; o teste da CSP em `spec-11.spec.ts` é "toda página", e a §11 tem o nível API (`tests/api/`).
- **T-148** (2026-12-02, `t-148-armadilhas-enxutas`): As armadilhas da CSP, da Cloudflare, do marimo e do D3 apontam a fonte em vez de repetir: mudar uma origem ou o deploy muda a SPEC §10, e o AGENTS só se a regra de trabalho mudar.
- **T-149** (2026-12-02, `t-149-paleta-og`): Mudou uma cor da paleta no `global.css`? O `tests/unit/palette.test.ts` reprova se o `OG_COLORS` (`src/assets/brand/og-ficha.ts`) ou os blocos do `.palette-inverse` não acompanharem.
- **T-150** (2026-12-02, `t-150-helpers-e2e`): Helper que mais de um spec usa fica em `tests/e2e/page-helpers.ts` (o `tokenColor` recebe o nome inteiro, `--color-ink`); slug de fixture vem de `fixtures.ts` (`fixtureMdx.slug`), e um mock com todos os posts sai do `diskPosts()`, nunca de uma lista escrita.
- **T-151** (2026-12-02, `t-151-votos-cliente`): Script que lê ou escreve votos e NOVO usa as constantes e as funções de `src/lib/votes-dom.ts`, nunca o nome do atributo escrito à mão; lista nova de `Card` põe o `<VoteItems />`, e o item é achado pelo `data-slug` do `<article>`.
- **T-152** (2026-12-02, `t-152-guarda-complexidade`): Função que passa dos tetos do `eslint.config.js` (complexidade 15, 30 instruções, profundidade 4, 90 linhas, 5 parâmetros) se divide; exceção só com `eslint-disable-next-line <regra> -- <motivo>`, e o script de `.astro` fica em funções, porque o nível superior dele escapa da guarda.
- **T-153** (2026-12-02, `t-153-guardas-lint`): Página nova em `src/pages/` entra na guarda de cores sem configuração; ler posts de `astro:content` fora do `getPublishedPosts()` reprova no `pnpm lint`.
