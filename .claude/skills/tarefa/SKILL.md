---
name: tarefa
description: Abre, planeja e fecha uma tarefa T-xx do specs/ROADMAP.md, na trilha leve ou completa. Use quando o autor pedir para implementar, pegar, continuar ou fechar uma tarefa (T-xx) do roadmap, ou chamar /tarefa. Não serve para post (trilha Post).
argument-hint: "[T-xx]"
---

# tarefa

A trilha (leve ou completa) sai da tabela das Trilhas do `CLAUDE.md`; na dúvida, a completa. Uma tarefa = um PR, num branch `t-XX-descricao-curta`. Trabalho descoberto no caminho vira tarefa nova no roadmap, com o próximo ID livre, e não escopo extra.

## Abrir

1. Leia a linha da tarefa no `specs/ROADMAP.md`. Sem ID no pedido, pegue a que o item 1 do "Como usar" de lá aponta. A coluna Depende de precisa estar vazia (`—`) ou citar só tarefas que já saíram da tabela, que estão fechadas e não bloqueiam; se citar uma tarefa ainda na tabela, pare e avise.
2. O histórico de uma tarefa fechada está no PR dela, e não no repositório (o comando está no item 3 do "Como usar").
3. Branch a partir da `main` atualizada. O primeiro commit só marca a linha `em andamento`: `docs(roadmap): T-XX em andamento [<requisitos>]`.

## Planejar

1. Leia só as seções da SPEC ligadas aos requisitos citados, e não a spec inteira. Se a tarefa citar o BRAND, leia só essa seção.
2. **Tarefa completa:** antes de editar código, apresente um plano curto e espere confirmação: arquivos a criar ou mudar, o que fica fora, como vai provar.
3. **Tarefa leve:** o plano é uma linha na descrição do PR, sem esperar confirmação.
4. Se a linha da tarefa pedir mudança de ADR ou de requisito, ou cair no "Pare e pergunte" do `CLAUDE.md`, a mudança é proposta no PR e espera o autor.

## Fazer

1. **Tarefa completa que entrega comportamento (RF ou RNF):** testes primeiro. Tire o `test.fixme` dos cenários da tarefa, ou escreva os testes a partir dos critérios de aceite da SPEC §3, §4 e §11. Rode-os e mostre que falham antes de implementar: um teste que já passa sem o código não prova nada.
   - Exceções: um spike prova com o relatório na descrição do PR (o que foi medido, como e o veredito); uma tarefa de infraestrutura prova com o comando ou o pipeline rodando, com a saída colada no PR. Não invente testes artificiais para elas.
2. Implemente até os testes e os gates ficarem verdes. Na tarefa leve, isso é o CI verde.

## Fechar

Tudo no mesmo PR da tarefa:

1. A linha da tarefa sai do `ROADMAP.md`, e o ID dela sai da coluna Depende de das outras (item 3 do "Como usar").
2. O que a próxima tarefa precisa saber e o detalhe da tarefa vão para onde diz o parágrafo abaixo das Trilhas do `CLAUDE.md`.
3. Se o comportamento mudou, o `SPEC.md` muda no requisito e na seção, sem parágrafo de revisão no topo (a revisão fica no PR).
4. Confira a Definition of Done do `CLAUDE.md` para a trilha.

## PR

- Título: `T-XX — <título curto> [<requisitos>]`. A primeira linha da descrição repete o ID e o título.
- Descrição, nesta ordem: a trilha (ex.: "Tarefa leve, só docs."); **Plano**; o que mudou, se não couber no plano; **Fora do escopo**, com a tarefa que cuida de cada item; `## Prova`, com os comandos e as saídas.
