---
name: tarefa
description: Abre, planeja e fecha uma tarefa T-xx do specs/ROADMAP.md, na trilha leve ou completa. Use quando o autor pedir para implementar, pegar, continuar ou fechar uma tarefa (T-xx) do roadmap, ou chamar /tarefa. Não serve para post (trilha Post).
argument-hint: "[T-xx]"
---

# tarefa

A trilha (leve ou completa) sai da tabela das Trilhas do `.claude/CLAUDE.md`; na dúvida, a completa. Uma tarefa = um PR, num branch `t-XX-descricao-curta`. Trabalho descoberto no caminho vira tarefa nova no ROADMAP, com o próximo ID livre, e não escopo extra.

## Abrir

1. Leia a linha da tarefa no `specs/ROADMAP.md`. Sem ID no pedido, pegue a que o item 1 do "Como usar" aponta. Se a coluna Depende de citar uma tarefa que ainda está na tabela, pare e avise; uma que já saiu está fechada e não bloqueia.
2. O histórico de uma tarefa fechada está no PR dela (comando no item 3 do "Como usar").
3. Branch a partir da `main` atualizada. O primeiro commit só marca a linha `em andamento`: `docs(roadmap): T-XX em andamento [<requisitos>]`.

## Planejar

1. Leia só as seções da SPEC dos requisitos citados e, se a tarefa citar a BRAND, só essa seção.
2. **Completa:** antes de editar código, apresente um plano curto (arquivos a criar ou mudar, o que fica fora, como vai provar) e espere confirmação.
3. **Leve:** o plano é uma linha na descrição do PR, sem esperar.
4. Mudança de ADR ou de requisito, ou algo do "Pare e pergunte", é proposta no PR e espera o autor.

## Fazer

1. **Completa que entrega comportamento (RF ou RNF):** testes primeiro. Tire o `test.fixme` dos cenários da tarefa, ou escreva os testes a partir dos critérios de aceite da SPEC §3, §4 e §11, e mostre que falham antes de implementar: um teste que já passa sem o código não prova nada.
   - Um spike prova com o relatório no PR (o que foi medido, como e o veredito); uma tarefa de infraestrutura, com o comando ou o pipeline rodando e a saída colada no PR. Não invente testes para elas.
2. Implemente até os testes e os gates ficarem verdes. Na leve, isso é o CI verde.

## Fechar

No mesmo PR:

1. A linha da tarefa sai do `ROADMAP.md`, e o ID dela sai da coluna Depende de das outras.
2. O que a próxima tarefa precisa saber vai para onde diz o parágrafo abaixo das Trilhas do `.claude/CLAUDE.md`; o detalhe da tarefa, para o PR.
3. Se o comportamento mudou, o `SPEC.md` muda no requisito e na seção, sem nota de revisão (a revisão fica no PR).
4. Confira a Definition of Done da trilha.

## PR

- Título: `T-XX — <título curto> [<requisitos>]`. A primeira linha da descrição repete o ID e o título.
- Descrição, nesta ordem: a trilha (ex.: "Tarefa leve, só docs."); **Plano**; o que mudou, se não couber no plano; **Fora do escopo**, com a tarefa que cuida de cada item; `## Prova`, com os comandos e as saídas.
