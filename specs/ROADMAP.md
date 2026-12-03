# Roadmap

A fila das tarefas abertas. O **quê** está em `SPEC.md`; aqui ficam as tarefas, as dependências entre elas e o status. Só entra tarefa aberta: a fechada sai da tabela, e o que ela fez está no PR dela e no histórico do git.

## Como usar

1. Pegue a primeira tarefa `pendente` cuja coluna Depende de esteja vazia (`—`) ou só cite tarefas já fora da tabela.
2. Marque-a `em andamento` no primeiro commit do PR. A primeira linha da descrição do PR cita o ID e o título da tarefa.
3. O PR que fecha a tarefa apaga a linha dela e tira o ID dela da coluna Depende de das outras. Para achar o PR de uma tarefa fechada: `gh pr list --state merged --search "T-XX in:title,body"`.
4. Uma tarefa nova leva o próximo ID livre (abaixo), e o número avança.
5. Uma tarefa cancelada sai da tabela; o motivo fica na descrição do PR que a cancela.

Status: `pendente`, `em andamento`, `bloqueada (motivo)`.

Próximo ID livre: **T-165**.

## Fila

| ID | Tarefa | Requisitos | Depende de | Status |
| --- | --- | --- | --- | --- |
| T-30 | i18n, se fizer sentido | P5 | — | pendente |
| T-137 | Lighthouse por amostra numa mudança do site. Desde a T-86, um PR só com post mede a home e esse post, mas um PR que mexe fora das pastas de post (modo `full`) mede a home e cada post publicado, com 5 execuções por URL. Na T-86, com 2 posts, o passo `Lighthouse` levou de 2 min 39 s a 2 min 44 s, e o job, de 3 min 14 s a 3 min 22 s. Pela estimativa da T-77 (~11,5 s por execução, ~55 s por URL), o job passa de 10 min perto do 9º ou 10º post e chega ao `timeout-minutes: 15` perto do 14º. Dividir as URLs entre jobs paralelos só adia o problema: com 100 posts, são ~90 min de Lighthouse por PR, o plano gratuito do GitHub roda 20 jobs ao mesmo tempo, e cada URL a mais é mais uma chance de vermelho por ruído. Direção (proposta de 27/11/2026): no modo `full`, medir a home, as fixtures e uma amostra de posts reais escolhida pelo build a partir do que cada post tem (math, figuras, caderno, o maior), sem URL escrita à mão. Cada post continua medido inteiro quando muda (modo `posts`), e o passe com todos os posts vai para um job agendado, semanal, fora do caminho do PR e do deploy. Ao disparar, medir de novo o custo por URL antes de fixar o tamanho da amostra. Muda o RNF-01 e o RNF-14, que hoje medem todos os posts no modo `full`: a mudança é proposta no PR e espera o autor (CLAUDE.md, Pare e pergunte). Plano B, se o autor mantiver todos os posts no `full`: dividir as URLs entre jobs paralelos, com um job final `lighthouse` para o check exigido do ruleset. Gatilho: o job `lighthouse` no modo `full` passar de 10 min. Mudança de CI | RNF-01, RNF-14 | — | pendente |
| T-160 | Procedimento de tarefa numa skill: o `/tarefa` traz os passos de abrir, planejar e fechar uma tarefa (a linha do ROADMAP e a regra de fechamento), que saem do texto fixo do `CLAUDE.md`; um `.claude/settings.json` no git nega a leitura dos segredos locais e libera os comandos de leitura e de teste, e nega `npm`, `yarn`, `pip` e `python` direto, que substituem a frase "Sempre `pnpm`... Sempre `uv run`" do `CLAUDE.md`. O DoD deixa de pedir o preview olhado a 360 px e no desktop numa tarefa leve só de docs, como já diz a coluna Prova das Trilhas. Tarefa leve, só configuração e docs; prova: uma sessão nova que chama o `/tarefa`, e o CI verde | RNF-12 | — | pendente |
| T-164 | `CLAUDE.md` sem duplicata: sai o que outra fonte já diz ou o que vai ficar desatualizado (o título `# Agent`, os links dentro de crase nas linhas de abertura, o bullet "CLAUDE.md aninhados", a linha "Frescor dos dados" nos Comandos, os limites e os nomes de função em "Complexidade", os bullets D3, "Modo inline" e "Branches", as linhas em branco triplas); "Dados de gráfico", "Cadernos" e a primeira metade do bullet "marimo" saem para as skills de post e para o `src/components/marimo/CLAUDE.md`, e as manias do `marimo check` vão para a linha "Cadernos" dos Comandos; Cores, Ícones e Cloudflare viram regras em `.claude/rules/` com `paths:`. Tarefa leve, só docs; prova: o tamanho do `CLAUDE.md` antes e depois, cada frase que saiu com o lugar onde ainda está, e o CI verde | RNF-12 | T-160 | pendente |
| T-163 | README e licenças: um `README.md` em pt-BR (o que é o blog, como rodar, como publicar um post, onde está cada documento e as licenças), sem repetir regra; o `LICENSE` com a MIT para o código e o `src/content/posts/LICENSE` com a CC BY 4.0 para o texto e as figuras dos posts; a marca e o avatar ficam sem licença de reuso, e as fontes seguem na OFL. Tarefa leve, só docs; prova: os links do README abrem, e o CI verde | RNF-12 | T-160 | pendente |
