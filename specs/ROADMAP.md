# Roadmap

A fila das tarefas abertas. O **quê** está em `SPEC.md`; aqui ficam as tarefas abertas, as dependências entre elas e o status.

## Como usar

1. Pegue a primeira tarefa `pendente` cuja coluna Depende de esteja vazia (`—`) ou só cite tarefas já fora da tabela.
2. Marque-a `em andamento` no primeiro commit do PR; o resto do PR segue a skill `/tarefa`.
3. O PR que fecha a tarefa apaga a linha dela e tira o ID dela da coluna Depende de das outras. Para achar o PR de uma tarefa fechada: `gh pr list --state merged --search "T-XX in:title,body"`.
4. Uma tarefa nova leva o próximo ID livre (abaixo), e o número avança.
5. Uma tarefa cancelada sai da tabela; o motivo fica na descrição do PR que a cancela.

Status: `pendente`, `em andamento`, `bloqueada (motivo)`.

Próximo ID livre: **T-199**.

## Fila

| ID | Tarefa | Requisitos | Depende de | Status |
| --- | --- | --- | --- | --- |
| T-198 | Remover os posts que não são fixtures: apagar `2026-10-por-que-este-blog`, `2026-10-como-o-blog-e-feito` e `2026-10-rascunho-de-teste`; o rascunho dos testes vira a `fixture-rascunho`; a Comece aqui e a Start here sem a seção "Por onde começar"; `/artigos/` e `/prototipos/` (e os do `/en/`) existem sempre, com uma mensagem de lista vazia | RF-02, RF-11, RF-14 | — | em andamento |
