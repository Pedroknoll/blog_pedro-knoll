# Roadmap

A fila das tarefas abertas. O **quê** está em `SPEC.md`; aqui ficam as tarefas, as dependências entre elas e o status. Só entra tarefa aberta: a fechada sai da tabela, e o que ela fez está no PR dela e no histórico do git.

## Como usar

1. Pegue a primeira tarefa `pendente` cuja coluna Depende de esteja vazia (`—`) ou só cite tarefas já fora da tabela.
2. Marque-a `em andamento` no primeiro commit do PR. A primeira linha da descrição do PR cita o ID e o título da tarefa.
3. O PR que fecha a tarefa apaga a linha dela e tira o ID dela da coluna Depende de das outras. Para achar o PR de uma tarefa fechada: `gh pr list --state merged --search "T-XX in:title,body"`.
4. Uma tarefa nova leva o próximo ID livre (abaixo), e o número avança.
5. Uma tarefa cancelada sai da tabela; o motivo fica na descrição do PR que a cancela.

Status: `pendente`, `em andamento`, `bloqueada (motivo)`.

Próximo ID livre: **T-167**.

## Fila

| ID | Tarefa | Requisitos | Depende de | Status |
| --- | --- | --- | --- | --- |
| T-30 | i18n, se fizer sentido | P5 | — | pendente |
| T-137 | Lighthouse por amostra numa mudança do site. Desde a T-86, um PR só com post mede a home e esse post, mas um PR que mexe fora das pastas de post (modo `full`) mede a home e cada post publicado, com 5 execuções por URL. Na T-86, com 2 posts, o passo `Lighthouse` levou de 2 min 39 s a 2 min 44 s, e o job, de 3 min 14 s a 3 min 22 s. Pela estimativa da T-77 (~11,5 s por execução, ~55 s por URL), o job passa de 10 min perto do 9º ou 10º post e chega ao `timeout-minutes: 15` perto do 14º. Dividir as URLs entre jobs paralelos só adia o problema: com 100 posts, são ~90 min de Lighthouse por PR, o plano gratuito do GitHub roda 20 jobs ao mesmo tempo, e cada URL a mais é mais uma chance de vermelho por ruído. Direção (proposta de 27/11/2026): no modo `full`, medir a home, as fixtures e uma amostra de posts reais escolhida pelo build a partir do que cada post tem (math, figuras, caderno, o maior), sem URL escrita à mão. Cada post continua medido inteiro quando muda (modo `posts`), e o passe com todos os posts vai para um job agendado, semanal, fora do caminho do PR e do deploy. Ao disparar, medir de novo o custo por URL antes de fixar o tamanho da amostra. Muda o RNF-01 e o RNF-14, que hoje medem todos os posts no modo `full`: a mudança é proposta no PR e espera o autor (CLAUDE.md, Pare e pergunte). Plano B, se o autor mantiver todos os posts no `full`: dividir as URLs entre jobs paralelos, com um job final `lighthouse` para o check exigido do ruleset. Gatilho: o job `lighthouse` no modo `full` passar de 10 min. Mudança de CI | RNF-01, RNF-14 | — | pendente |
| T-166 | `CLAUDE.md` aninhados sem duplicata e sem fato vencido, pelo `/doctor` da T-164: no `src/components/viz/CLAUDE.md`, sai o que o `CLAUDE.md` da raiz já diz (o bullet do `astro-island`, o do Svelte 5 e a frase do `check:svelte`) e a linha da guarda de cores, que a `.claude/rules/cores.md` já carrega nessa pasta; no `src/components/marimo/CLAUDE.md`, sai a linha dos tokens (a mesma regra) e o parêntese "que só a T-24 libera" (o tema escuro já saiu), e o "Na T-97, … quebrou" vira regra no presente. O congelamento da viz (T-155) fica; o autor decide se "nesse post, as primitivas são revistas" é parte do post ou tarefa à parte (RNF-14). Tarefa leve, só docs; prova: cada frase que saiu com o lugar onde ainda está, o `/doctor` prompt-audit sem achado nos dois arquivos, e o CI verde | RNF-12 | — | pendente |
| T-163 | README e licenças: um `README.md` em pt-BR (o que é o blog, como rodar, como publicar um post, onde está cada documento e as licenças), sem repetir regra; o `LICENSE` com a MIT para o código e o `src/content/posts/LICENSE` com a CC BY 4.0 para o texto e as figuras dos posts; a marca e o avatar ficam sem licença de reuso, e as fontes seguem na OFL. Tarefa leve, só docs; prova: os links do README abrem, e o CI verde | RNF-12 | — | pendente |
| T-165 | SPEC §9 sem o Mapa: a frase "A estrutura do repositório e os arquivos da marca estão no 'Mapa' do `CLAUDE.md`, que muda no mesmo PR que cria, move ou apaga um arquivo de topo" cita a seção que a T-159 tirou; ela sai, e a seção fica só com o que diz depois (as convenções no `CLAUDE.md`; as versões, as dependências e a configuração aqui). Tarefa leve, só docs; prova: `git grep -n '"Mapa"' specs/` vazio, e o CI verde | RNF-12 | — | em andamento |
