# Roadmap

A fila das tarefas abertas. O **quê** está em `SPEC.md`; aqui ficam as tarefas, as dependências entre elas e o status. Só entra tarefa aberta: a fechada sai da tabela, e o que ela fez está no PR dela e no histórico do git.

## Como usar

1. Pegue a primeira tarefa `pendente` cuja coluna Depende de esteja vazia (`—`) ou só cite tarefas já fora da tabela.
2. Marque-a `em andamento` no primeiro commit do PR. Branch: `t-XX-descricao-curta`. A primeira linha da descrição do PR cita o ID e o título da tarefa.
3. Leia só as seções da SPEC ligadas aos requisitos citados na tarefa.
4. O PR que fecha a tarefa apaga a linha dela e tira o ID dela da coluna Depende de das outras. O que a próxima tarefa precisa saber e não está óbvio no código entra, no mesmo PR, no `AGENTS.md` (o da raiz ou o da pasta) ou na SPEC; o detalhe (o que foi medido, tentado e descartado) fica na descrição do PR. Para achar o PR de uma tarefa fechada: `gh pr list --state merged --search "T-XX in:title,body"`.
5. Se a tarefa revelar trabalho novo, adicione uma tarefa com o próximo ID livre (abaixo) e avance o número; não amplie a tarefa atual.
6. Uma decisão nova do autor muda o requisito ou o ADR da SPEC no mesmo PR, sem histórico no topo da SPEC.
7. Uma tarefa cancelada sai da tabela; o motivo fica na descrição do PR que a cancela.

Posts não são tarefas e não entram aqui: seguem a trilha Post do AGENTS.md (RNF-14).

Status: `pendente`, `em andamento`, `bloqueada (motivo)`.

Próximo ID livre: **T-164**.

## Fila

| ID | Tarefa | Requisitos | Depende de | Status |
| --- | --- | --- | --- | --- |
| T-30 | i18n, se fizer sentido | P5 | — | pendente |
| T-137 | Lighthouse por amostra numa mudança do site. Desde a T-86, um PR só com post mede a home e esse post, mas um PR que mexe fora das pastas de post (modo `full`) mede a home e cada post publicado, com 5 execuções por URL. Na T-86, com 2 posts, o passo `Lighthouse` levou de 2 min 39 s a 2 min 44 s, e o job, de 3 min 14 s a 3 min 22 s. Pela estimativa da T-77 (~11,5 s por execução, ~55 s por URL), o job passa de 10 min perto do 9º ou 10º post e chega ao `timeout-minutes: 15` perto do 14º. Dividir as URLs entre jobs paralelos só adia o problema: com 100 posts, são ~90 min de Lighthouse por PR, o plano gratuito do GitHub roda 20 jobs ao mesmo tempo, e cada URL a mais é mais uma chance de vermelho por ruído. Direção (proposta de 27/11/2026): no modo `full`, medir a home, as fixtures e uma amostra de posts reais escolhida pelo build a partir do que cada post tem (math, figuras, caderno, o maior), sem URL escrita à mão. Cada post continua medido inteiro quando muda (modo `posts`), e o passe com todos os posts vai para um job agendado, semanal, fora do caminho do PR e do deploy. Ao disparar, medir de novo o custo por URL antes de fixar o tamanho da amostra. Muda o RNF-01 e o RNF-14, que hoje medem todos os posts no modo `full`: a mudança é proposta no PR e espera o autor (AGENTS.md, Pare e pergunte). Plano B, se o autor mantiver todos os posts no `full`: dividir as URLs entre jobs paralelos, com um job final `lighthouse` para o check exigido do ruleset. Gatilho: o job `lighthouse` no modo `full` passar de 10 min. Mudança de CI | RNF-01, RNF-14 | — | pendente |
| T-156 | As regras dos agentes no `CLAUDE.md`: os três `AGENTS.md` (raiz, viz e marimo) viram `CLAUDE.md` por `git mv`, e saem os `CLAUDE.md` que só importavam o AGENTS; as referências vivas passam ao nome novo (a SPEC, o "Como usar" do ROADMAP, as skills, os arquivos aninhados e o `.prettierignore`). Tarefa leve, só docs e configuração; prova: o `git grep AGENTS` sem resultado, uma sessão nova que lista no `/memory` o `CLAUDE.md` da raiz e, ao abrir um arquivo da viz, o dela, e o CI verde | RNF-12 | T-162 | pendente |
| T-157 | Regras de uma área em `.claude/rules/`: as armadilhas e convenções que valem para uma pasta ou um tipo de arquivo só (pnpm, CSP e testes E2E, fontes, OG e sharp, Lighthouse, Tailwind) saem do `CLAUDE.md` para arquivos com `paths:`, sem mudança de texto. Tarefa leve, só docs; prova: cada frase movida sai igual (`diff` no PR), o tamanho do `CLAUDE.md` antes e depois, e o CI verde | RNF-12 | T-156 | pendente |
| T-159 | Mapa enxuto: o "Mapa" do `CLAUDE.md` fica com o que não se acha listando as pastas (o lugar do que não é óbvio e o que não existe), e as referências `(T-xx)` saem onde não apontam um documento a ler. Tarefa leve, só docs; prova: o tamanho do `CLAUDE.md` antes e depois, e o CI verde | RNF-12 | T-157 | pendente |
| T-160 | Procedimento de tarefa numa skill: o `/tarefa` traz os passos de abrir, planejar e fechar uma tarefa (a linha do ROADMAP e a regra de fechamento), que saem do texto fixo do `CLAUDE.md`; um `.claude/settings.json` no git nega a leitura dos segredos locais e libera os comandos de leitura e de teste. Tarefa leve, só configuração e docs; prova: uma sessão nova que chama o `/tarefa`, e o CI verde | RNF-12 | T-159 | pendente |
| T-162 | SPEC e BRAND sem cópia: as cópias do `content.config.ts`, do `astro.config.mjs`, do `wrangler.jsonc` e do contrato Svelte saem da SPEC, que aponta o arquivo e fica com as regras que o código não mostra; a SPEC §9 perde as convenções que o AGENTS já tem, e o "Como usar" do ROADMAP, o que o AGENTS já diz; a BRAND perde o apêndice de SVGs, a §13 e a árvore da §0, e a lista de cores da §0 aponta o AGENTS. Tarefa leve, só docs; prova: um `grep` por regra com uma ocorrência só, o tamanho da SPEC e da BRAND antes e depois, e o CI verde | RNF-12 | — | em andamento |
| T-163 | README e licenças: um `README.md` em pt-BR (o que é o blog, como rodar, como publicar um post, onde está cada documento e as licenças), sem repetir regra; o `LICENSE` com a MIT para o código e o `src/content/posts/LICENSE` com a CC BY 4.0 para o texto e as figuras dos posts; a marca e o avatar ficam sem licença de reuso, e as fontes seguem na OFL. Tarefa leve, só docs; prova: os links do README abrem, e o CI verde | RNF-12 | T-160 | pendente |
