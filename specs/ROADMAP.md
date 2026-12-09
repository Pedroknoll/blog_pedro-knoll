# Roadmap

A fila das tarefas abertas. O **quê** está em `SPEC.md`; aqui ficam as tarefas abertas, as dependências entre elas e o status.

## Como usar

1. Pegue a primeira tarefa `pendente` cuja coluna Depende de esteja vazia (`—`) ou só cite tarefas já fora da tabela.
2. Marque-a `em andamento` no primeiro commit do PR; o resto do PR segue a skill `/tarefa`.
3. O PR que fecha a tarefa apaga a linha dela e tira o ID dela da coluna Depende de das outras. Para achar o PR de uma tarefa fechada: `gh pr list --state merged --search "T-XX in:title,body"`.
4. Uma tarefa nova leva o próximo ID livre (abaixo), e o número avança.
5. Uma tarefa cancelada sai da tabela; o motivo fica na descrição do PR que a cancela.

Status: `pendente`, `em andamento`, `bloqueada (motivo)`.

Próximo ID livre: **T-201**.

## Fila

| ID | Tarefa | Requisitos | Depende de | Status |
| --- | --- | --- | --- | --- |
| T-199 | Home sem post publicado: hoje mostra `Todos os 0 posts →` e as faixas `/ RECENTES` e `/ MAIS VOTADOS` vazias; decidir e implementar o estado vazio da home nos dois idiomas | RF-01, RF-25 | — | pendente |
| T-200 | Leituras da Comece aqui e da Start here de volta: com os primeiros posts publicados, a seção de leituras pelo `ReadingList` volta às duas páginas, e o `start-here.spec.ts` volta a conferir a lista, o item de post (data, `NOVO`, título h3, tempo, sem votos e sem descrição) e a largura dela; o `layout.spec.ts`, os 4 scripts da `/comece-aqui/` | RF-14 | — | pendente |
