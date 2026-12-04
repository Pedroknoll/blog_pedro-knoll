# Roadmap

A fila das tarefas abertas. O **quê** está em `SPEC.md`; aqui ficam as tarefas abertas, as dependências entre elas e o status.

## Como usar

1. Pegue a primeira tarefa `pendente` cuja coluna Depende de esteja vazia (`—`) ou só cite tarefas já fora da tabela.
2. Marque-a `em andamento` no primeiro commit do PR; o resto do PR segue a skill `/tarefa`.
3. O PR que fecha a tarefa apaga a linha dela e tira o ID dela da coluna Depende de das outras. Para achar o PR de uma tarefa fechada: `gh pr list --state merged --search "T-XX in:title,body"`.
4. Uma tarefa nova leva o próximo ID livre (abaixo), e o número avança.
5. Uma tarefa cancelada sai da tabela; o motivo fica na descrição do PR que a cancela.

Status: `pendente`, `em andamento`, `bloqueada (motivo)`.

Próximo ID livre: **T-170**.

## Fila

| ID | Tarefa | Requisitos | Depende de | Status |
| --- | --- | --- | --- | --- |
| T-30 | i18n, se fizer sentido | P5 | — | pendente |
| T-137 | Lighthouse por amostra numa mudança do site. Um PR só com post mede a home e esse post, mas um PR que mexe fora das pastas de post (modo `full`) mede a home e cada post publicado, com 5 execuções por URL. A ~11,5 s por execução (~55 s por URL), o job passa de 10 min perto do 9º ou 10º post e chega ao `timeout-minutes: 15` perto do 14º. Dividir as URLs entre jobs paralelos só adia o problema: com 100 posts, são ~90 min de Lighthouse por PR, o plano gratuito do GitHub roda 20 jobs ao mesmo tempo, e cada URL a mais é mais uma chance de vermelho por ruído. Direção: no modo `full`, medir a home, as fixtures e uma amostra de posts reais escolhida pelo build a partir do que cada post tem (math, figuras, caderno, o maior), sem URL escrita à mão. Cada post continua medido inteiro quando muda (modo `posts`), e o passe com todos os posts vai para um job agendado, semanal, fora do caminho do PR e do deploy. Ao disparar, medir de novo o custo por URL antes de fixar o tamanho da amostra. Muda o RNF-01 e o RNF-14, que hoje medem todos os posts no modo `full`: a mudança é proposta no PR e espera o autor (Pare e pergunte). Plano B, se o autor mantiver todos os posts no `full`: dividir as URLs entre jobs paralelos, com um job final `lighthouse` para o check exigido do ruleset. Gatilho: o job `lighthouse` no modo `full` passar de 10 min | RNF-01, RNF-14 | — | pendente |
| T-169 | Contradições dos docs para o autor decidir. Cada uma muda requisito, ADR ou decisão da marca: o PR propõe e espera o autor (Pare e pergunte). (1) BRAND §9.12: o filtro fica "abaixo do h1 e acima da contagem", e o código e a §9.2 põem a contagem antes. (2) BRAND §11: o adesivo tem "nó em latão", e a §4 deixa o latão só no código. (3) O exemplo `fol-001_embeddings.py` da RF-06 e da BRAND §9.5 ainda traz o fólio. (4) A SPEC §9 pré-aprova o `d3-scale-chromatic`, e a §8 o proíbe. (5) A ADR-03 e a RF-09 falam em D3 para cálculo, e nenhum `d3-*` está instalado: a geometria está em `src/lib/viz/`. (6) O `typescript-eslint` está instalado e fora da lista da SPEC §9. (7) A RNF-01 diz que o `lighthouse-fixtures` não roda no modo `posts`, e a SPEC §10 e o CI o rodam sem medir. (8) O HSTS da SPEC §10 diz "sem `preload`; decidir depois". (9) A BRAND §9.8 e o `src/components/viz/CLAUDE.md` limitam a duas notas por figura, e a SPEC §8 não. (10) A `.claude/rules/fontes.md` manda medir uma face nova com o Lighthouse, e a `.claude/rules/lighthouse.md` diz que o LCP não muda com fonte. (11) O item 1 do "Como usar" aceita Depende de com tarefa fora da tabela, e a skill `/tarefa` exige `—`. (12) Onze arquivos de `src/` e `tests/` citam "Q24" (`git grep Q24`), e esse ID não existe na SPEC. Leve se só mudar a redação; completa se mudar comportamento | RNF-01, RNF-12, RF-06, RF-09, ADR-03 | — | pendente |
| T-163 | README e licenças: um `README.md` em pt-BR (o que é o blog, como rodar, como publicar um post, onde está cada documento e as licenças), sem repetir regra; o `LICENSE` com a MIT para o código e o `src/content/posts/LICENSE` com a CC BY 4.0 para o texto e as figuras dos posts; a marca e o avatar ficam sem licença de reuso, e as fontes seguem na OFL. Tarefa leve, só docs; prova: os links do README abrem, e o CI verde | RNF-12 | — | pendente |
