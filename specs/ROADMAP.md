# Roadmap

A fila das tarefas abertas. O **quê** está em `SPEC.md`; aqui ficam as tarefas, as dependências entre elas e o status. Só entra tarefa aberta: a fechada sai da tabela, e o que ela fez está no PR dela e no histórico do git.

## Como usar

1. Pegue a primeira tarefa `pendente` cuja coluna Depende de esteja vazia (`—`) ou só cite tarefas já fora da tabela.
2. Marque-a `em andamento` no primeiro commit do PR. A primeira linha da descrição do PR cita o ID e o título da tarefa.
3. O PR que fecha a tarefa apaga a linha dela e tira o ID dela da coluna Depende de das outras. Para achar o PR de uma tarefa fechada: `gh pr list --state merged --search "T-XX in:title,body"`.
4. Uma tarefa nova leva o próximo ID livre (abaixo), e o número avança.
5. Uma tarefa cancelada sai da tabela; o motivo fica na descrição do PR que a cancela.

Status: `pendente`, `em andamento`, `bloqueada (motivo)`.

Próximo ID livre: **T-169**.

## Fila

| ID | Tarefa | Requisitos | Depende de | Status |
| --- | --- | --- | --- | --- |
| T-30 | i18n, se fizer sentido | P5 | — | pendente |
| T-137 | Lighthouse por amostra numa mudança do site. Desde a T-86, um PR só com post mede a home e esse post, mas um PR que mexe fora das pastas de post (modo `full`) mede a home e cada post publicado, com 5 execuções por URL. Na T-86, com 2 posts, o passo `Lighthouse` levou de 2 min 39 s a 2 min 44 s, e o job, de 3 min 14 s a 3 min 22 s. Pela estimativa da T-77 (~11,5 s por execução, ~55 s por URL), o job passa de 10 min perto do 9º ou 10º post e chega ao `timeout-minutes: 15` perto do 14º. Dividir as URLs entre jobs paralelos só adia o problema: com 100 posts, são ~90 min de Lighthouse por PR, o plano gratuito do GitHub roda 20 jobs ao mesmo tempo, e cada URL a mais é mais uma chance de vermelho por ruído. Direção (proposta de 27/11/2026): no modo `full`, medir a home, as fixtures e uma amostra de posts reais escolhida pelo build a partir do que cada post tem (math, figuras, caderno, o maior), sem URL escrita à mão. Cada post continua medido inteiro quando muda (modo `posts`), e o passe com todos os posts vai para um job agendado, semanal, fora do caminho do PR e do deploy. Ao disparar, medir de novo o custo por URL antes de fixar o tamanho da amostra. Muda o RNF-01 e o RNF-14, que hoje medem todos os posts no modo `full`: a mudança é proposta no PR e espera o autor (CLAUDE.md, Pare e pergunte). Plano B, se o autor mantiver todos os posts no `full`: dividir as URLs entre jobs paralelos, com um job final `lighthouse` para o check exigido do ruleset. Gatilho: o job `lighthouse` no modo `full` passar de 10 min. Mudança de CI | RNF-01, RNF-14 | — | pendente |
| T-168 | Docs mais simples, num PR só, da fonte para quem a cita: (1) `specs/` (SPEC, BRAND, ROADMAP e o spike da T-97), sem repetição, sem histórico que o PR da tarefa já guarda e sem fato vencido, mudando só a redação: o spike é registro e não perde o que foi medido, e um requisito, ADR ou critério de aceite que precisar mudar é proposto no PR e espera o autor (CLAUDE.md, Pare e pergunte); (2) o `CLAUDE.md` da raiz e os aninhados, mais os 3 cortes do `/doctor` da T-166 (no `src/components/viz/CLAUDE.md`, o "`client:load` só com justificativa no PR", que a raiz já diz; no `src/components/marimo/CLAUDE.md`, a versão do marimo com data, que a raiz também tem, e as três mensagens de erro copiadas de `src/lib/notebook.ts`); (3) as regras de `.claude/rules/`; (4) as skills de `.claude/skills/`. Cada passo confere as citações do anterior (seção, caminho, nome). Tarefa leve, só docs; prova: cada frase que saiu com o lugar onde ainda está ou o motivo de sair, nenhuma citação órfã de seção renomeada ou apagada (`git grep`), o tamanho de cada arquivo antes e depois, e o CI verde | RNF-12 | — | em andamento |
| T-163 | README e licenças: um `README.md` em pt-BR (o que é o blog, como rodar, como publicar um post, onde está cada documento e as licenças), sem repetir regra; o `LICENSE` com a MIT para o código e o `src/content/posts/LICENSE` com a CC BY 4.0 para o texto e as figuras dos posts; a marca e o avatar ficam sem licença de reuso, e as fontes seguem na OFL. Tarefa leve, só docs; prova: os links do README abrem, e o CI verde | RNF-12 | T-168 | pendente |
