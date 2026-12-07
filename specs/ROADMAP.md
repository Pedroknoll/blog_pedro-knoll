# Roadmap

A fila das tarefas abertas. O **quê** está em `SPEC.md`; aqui ficam as tarefas abertas, as dependências entre elas e o status.

## Como usar

1. Pegue a primeira tarefa `pendente` cuja coluna Depende de esteja vazia (`—`) ou só cite tarefas já fora da tabela.
2. Marque-a `em andamento` no primeiro commit do PR; o resto do PR segue a skill `/tarefa`.
3. O PR que fecha a tarefa apaga a linha dela e tira o ID dela da coluna Depende de das outras. Para achar o PR de uma tarefa fechada: `gh pr list --state merged --search "T-XX in:title,body"`.
4. Uma tarefa nova leva o próximo ID livre (abaixo), e o número avança.
5. Uma tarefa cancelada sai da tabela; o motivo fica na descrição do PR que a cancela.

Status: `pendente`, `em andamento`, `bloqueada (motivo)`.

Próximo ID livre: **T-183**.

## Fila

| ID | Tarefa | Requisitos | Depende de | Status |
| --- | --- | --- | --- | --- |
| T-30 | i18n, se fizer sentido | P5 | — | pendente |
| T-137 | Lighthouse por amostra numa mudança do site. Um PR só com post mede a home e esse post, mas um PR que mexe fora das pastas de post (modo `full`) mede a home e cada post publicado, com 5 execuções por URL. A ~11,5 s por execução (~55 s por URL), o job passa de 10 min perto do 9º ou 10º post e chega ao `timeout-minutes: 15` perto do 14º. Dividir as URLs entre jobs paralelos só adia o problema: com 100 posts, são ~90 min de Lighthouse por PR, o plano gratuito do GitHub roda 20 jobs ao mesmo tempo, e cada URL a mais é mais uma chance de vermelho por ruído. Direção: no modo `full`, medir a home, as fixtures e uma amostra de posts reais escolhida pelo build a partir do que cada post tem (math, figuras, caderno, o maior), sem URL escrita à mão. Cada post continua medido inteiro quando muda (modo `posts`), e o passe com todos os posts vai para um job agendado, semanal, fora do caminho do PR e do deploy. Ao disparar, medir de novo o custo por URL antes de fixar o tamanho da amostra. Muda o RNF-01 e o RNF-14, que hoje medem todos os posts no modo `full`: a mudança é proposta no PR e espera o autor (Pare e pergunte). Plano B, se o autor mantiver todos os posts no `full`: dividir as URLs entre jobs paralelos, com um job final `lighthouse` para o check exigido do ruleset. Gatilho: o job `lighthouse` no modo `full` passar de 10 min | RNF-01, RNF-14 | — | pendente |
| T-163 | README e licenças: um `README.md` em pt-BR (o que é o blog, como rodar, como publicar um post, onde está cada documento e as licenças), sem repetir regra; o `LICENSE` com a MIT para o código e o `src/content/posts/LICENSE` com a CC BY 4.0 para o texto e as figuras dos posts; a marca e o avatar ficam sem licença de reuso, e as fontes seguem na OFL. Tarefa leve, só docs; prova: os links do README abrem, e o CI verde | RNF-12 | — | pendente |
| T-173 | Reestilização do header: ajustar o espaço entre os links e separar o botão de busca dos botões de tema, com mais distância ou um filete vertical sutil. Muda o header dos "Elementos comuns" da SPEC §3 | RF-15, RF-17 | — | em andamento |
| T-174 | Reestilização do post: quebra de linha melhor nos metadados abaixo de `sm`; relacionados sem a descrição nos blocos; no compartilhar, abaixo de `sm`, os links em linhas separadas (o autor passa uma referência). Muda a forma do RF-04, do RF-18 e do RF-23 na SPEC | RF-04, RF-18, RF-23 | — | pendente |
| T-175 | Comece aqui e Inscrição confirmada como páginas `.astro` em `src/pages/`, sem o MDX em `src/content/`. Muda o RF-14, o RF-24 e a convenção "Conteúdo" do `.claude/CLAUDE.md` ("Editar a Comece aqui é mudar só o MDX") | RF-14, RF-24 | — | pendente |
| T-176 | Reestruturar a página `/mais-votados/`. O autor define a nova forma antes de a tarefa abrir. Muda o RF-02 e talvez o RF-25 | RF-02, RF-25 | — | pendente |
| T-178 | Rótulo de seção abaixo de `sm`: o código e o `related.spec` ficam em 12 px com filete de 1 px, e a SPEC §3 ("Rótulo de seção") pede 15 px com filete de 2 px. O autor decide qual lado vale; a tarefa alinha o outro e o teste | RF-18, RF-19, RF-01 | — | pendente |
| T-179 | Data de atualização no head: o `Seo.astro` emite `article:modified_time`, e o RF-04 diz `og:updated_time`. O autor decide qual vale; a tarefa alinha o código, a SPEC e o `fixtures.spec` | RF-04, RF-12 | — | pendente |
| T-180 | Testes que quebram quando um protótipo real for publicado: o `filter.spec` ("a contagem de /artigos/ e de /prototipos/") exige um protótipo só, e o `home.spec` espera a `fixture-md` como único item da faixa de protótipos. Fere o RNF-14: o laço sobre os publicados só confere o que vale para qualquer post | RNF-14, RF-01, RF-02 | — | pendente |
| T-181 | O `font-budget.spec` não visita o "primeiro tipo" que a SPEC §9 ("Guarda") pede: o `pagesForTheme` abre a home, os posts e a primeira tag, mas nenhuma página de tipo (`/artigos/`, `/prototipos/`) | RNF-01 | — | pendente |
| T-182 | Ano do footer: o `Footer.astro` usa `new Date().getFullYear()`, e a SPEC §3 ("Footer") fixa `Pedro Knoll · 2026`. O autor decide qual vale | RF-15 | — | pendente |
