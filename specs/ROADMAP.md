# Roadmap

A fila das tarefas abertas. O **quê** está em `SPEC.md`; aqui ficam as tarefas abertas, as dependências entre elas e o status.

## Como usar

1. Pegue a primeira tarefa `pendente` cuja coluna Depende de esteja vazia (`—`) ou só cite tarefas já fora da tabela.
2. Marque-a `em andamento` no primeiro commit do PR; o resto do PR segue a skill `/tarefa`.
3. O PR que fecha a tarefa apaga a linha dela e tira o ID dela da coluna Depende de das outras. Para achar o PR de uma tarefa fechada: `gh pr list --state merged --search "T-XX in:title,body"`.
4. Uma tarefa nova leva o próximo ID livre (abaixo), e o número avança.
5. Uma tarefa cancelada sai da tabela; o motivo fica na descrição do PR que a cancela.

Status: `pendente`, `em andamento`, `bloqueada (motivo)`.

Próximo ID livre: **T-196**.

## Fila

| ID | Tarefa | Requisitos | Depende de | Status |
| --- | --- | --- | --- | --- |
| T-189 | Páginas em inglês. O `i18n` no `astro.config.mjs` (`defaultLocale: "pt-br"`, `locales: ["pt-br", "en"]`, `routing.prefixDefaultLocale: false`); as rotas `/en/`, `/en/blog/[slug]/`, `/en/articles/`, `/en/prototypes/`, `/en/most-voted/`, `/en/start-here/`, `/en/tags/[tag]/` e o `/en/404.html`, com o mapa dos segmentos ao lado do `kind.ts`, porque o Astro não os traduz; o dicionário `en`, pelos microtextos da BRAND §10; o `<html lang>`; o seletor de idioma no header (§3, Elementos comuns); o texto das figuras de `figs/` pelo idioma da página (§8) e a faixa do caderno em inglês (RF-08). O Lighthouse, o axe, o `check:js`, o `check:links` e o `check:svg` passam a cobrir o `/en/`, o Lighthouse pela amostra de `scripts/lib/lighthouse-sample.ts` no PR (o `/en/` sem passar de ~10 min no job) e no passe semanal `lighthouse-all.yml`. Medir o tempo do build com as páginas dobradas (RNF-08) e o CSS: o Tailwind lê todo texto de `src/`, e uma palavra em inglês do dicionário (`hidden`, `block`) vira classe. O `.claude/CLAUDE.md` (primeira linha e Nomes) passa a citar as rotas `/en/` | P5, RF-01, RF-02, RF-04, RF-08, RF-09, RF-14, RNF-01, RNF-04, RNF-05, RNF-08 | — | em andamento |
| T-190 | SEO por idioma (RF-12): o `hreflang` `pt-BR`, `en` e `x-default` (o pt-BR) e a canonical de cada página com par; o `inLanguage`, o `og:locale` com o `og:locale:alternate` e os `<title>` em inglês; o sitemap pela opção `i18n` do `@astrojs/sitemap`; o `/en/rss.xml` e o `RSS` do footer pelo idioma (RF-10); a OG em inglês, em `/en/blog/<slug>/og.png` (RF-16) | RF-10, RF-12, RF-16, RNF-05 | T-189 | pendente |
| T-191 | Busca por idioma (RF-15): o Pagefind separa o índice pelo `<html lang>`, sem `force_language`; `src/integrations/pagefind.ts` confere as páginas indexadas de cada idioma contra os posts do build; o botão e o diálogo em inglês nas páginas em inglês. Prova no Playwright da API, sob a CSP efetiva: a busca do `/en/` só acha `/en/blog/` | RF-15, RNF-07 | T-189 | pendente |
| T-192 | Comentários, newsletter e votos nos dois idiomas. Giscus: o mesmo termo (o slug) nos dois idiomas e o widget de `giscus.app/en/widget` nas páginas em inglês (RF-19). Kit: um formulário por idioma, com os dois ids no `src/site.config.ts`, e a `/en/subscription-confirmed/` (RF-24); antes, o autor cria no Kit o formulário e a lista em inglês, com o redirecionamento para essa página. Votos: um teste de API prova que o voto em `/en/blog/<slug>/` soma no total de `/blog/<slug>/` (RF-25) | RF-19, RF-24, RF-25 | T-189 | pendente |
| T-193 | Testes nos dois idiomas: os specs de `tests/e2e` que buscam elementos pelo texto visível (27 de 48) rodam em pt-BR e em inglês, com os literais de cada idioma num módulo de `tests/e2e/`, sem mudar o que se confere no pt-BR. O teste não lê o dicionário de `src/i18n/`: o texto esperado fica escrito no teste | RNF-04, RNF-14 | T-189 | pendente |
| T-194 | Skill de tradução, `.claude/skills/post-traducao/`: traduz para o inglês a prosa, o `title`, a `description`, o `coverAlt`, os apêndices e o texto das figuras de `figs/` (§8), na voz em inglês da BRAND §10; não mexe em código, math, imports, componentes, props técnicas nem citações (copiadas do original); grava o `sourceHash`; atualiza uma tradução desatualizada; e, ao fim, lista o que o autor revisa (termos, rótulos que vêm dos dados, trechos ambíguos). As skills `novo-post` e `post-figura` passam a citar a tradução. Tarefa leve; prova: a skill rodada numa fixture ainda sem inglês, com o build e o `check:translations` verdes | P5, RNF-14 | — | pendente |
| T-195 | Tradução obrigatória (§6, RNF-09): post com `draft: false` sem `index.en.md(x)` quebra o build, no de produção e no de teste, citando a pasta. Antes, as fixtures que faltam ganham o inglês, e os posts publicados, a tradução pela skill da T-194, cada um na trilha Post. Fecha antes do lançamento | P5, RNF-09 | T-189, T-194 | pendente |
| T-163 | README e licenças: um `README.md` em pt-BR (o que é o blog, como rodar, como publicar um post, onde está cada documento e as licenças), sem repetir regra; o `LICENSE` com a MIT para o código e o `src/content/posts/LICENSE` com a CC BY 4.0 para o texto e as figuras dos posts; a marca e o avatar ficam sem licença de reuso, e as fontes seguem na OFL. Tarefa leve, só docs; prova: os links do README abrem, e o CI verde | RNF-12 | — | pendente |
