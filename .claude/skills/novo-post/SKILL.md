---
name: novo-post
description: Cria um post novo do blog pk.log. Pergunta ao autor título, descrição, tipo e tags e cria src/content/posts/AAAA-MM-<slug>/index.mdx com draft true. Traz a tabela de degrau e skill e o checklist de publicar.
disable-model-invocation: true
---

# novo-post

Cria a pasta do post e para. Título, descrição e tags vêm do autor, nesta conversa; sem frase provisória no arquivo. O slug da rota é o nome da pasta, `AAAA-MM-<slug>` (SPEC §6).

## Perguntas

Numa mensagem só. Se um campo não servir, peça de novo antes de criar o arquivo.

- Título, até 90 caracteres.
- Descrição, de 50 a 160 caracteres. Mostre a contagem: o schema valida também o rascunho (SPEC §6).
- Tipo: `article` (Artigo) ou `prototype` (Protótipo), com os rótulos de `src/lib/kind.ts`. No frontmatter entra o valor inglês.
- Tags: `^[a-z0-9-]+$`, até 6. Para reuso, liste as tags dos posts publicados (pasta sem `fixture-` e sem `draft: true`).

Com as respostas, proponha o sufixo do slug a partir do título (minúsculas, sem acento, `^[a-z0-9-]+$`) e confirme antes de criar a pasta.

## Arquivo

`src/content/posts/AAAA-MM-<slug>/index.mdx`, com o ano e o mês de hoje e o corpo vazio. Frontmatter na ordem do exemplo da SPEC §6, com os valores confirmados; `pubDate` é hoje. Sem `cover`, a não ser que o autor dê `cover` e `coverAlt` juntos.

```yaml
---
title: ""
description: ""
pubDate: AAAA-MM-DD
kind: article
tags: []
draft: true
---
```

Confira com `SHOW_DRAFTS=true pnpm build` e `ls dist/blog/AAAA-MM-<slug>/index.html`.

## Degrau e skill

A escada está na SPEC §8.

| Degrau | Skill |
| --- | --- |
| 0, texto | `post-prosa` |
| 1 a 3, figura | `/post-figura` |
| dados de uma figura | `/post-dados` |
| 4 e 5, caderno | `post-caderno` |

## Publicar

Imprima este checklist e pare; a trilha Post e a Definition of Done estão no `.claude/CLAUDE.md`.

- Branch `post/AAAA-MM-<slug>`.
- `draft: false` e `pubDate` do dia da publicação; a pasta fica com o mês da criação.
- Com o original pronto, `/post-traducao <pasta>`: o `index.en.md(x)` revisado pelo autor, pela lista que a skill entrega, e o `pnpm check:translations` sem aviso da pasta.
- `git diff --stat main...` só com a pasta do post.
- `pnpm lint` e `pnpm astro check`; com `.svelte`, em seguida `pnpm check:svelte`. O `pnpm lint` não roda os dois.
- Com caderno, `uv run marimo check --strict <arquivo>`.
- PR, todos os checks verdes, preview a 360 px e no desktop, squash merge.

## Onde parar

Só arquivos dentro da pasta do post (RNF-14). Mudar um componente, o schema ou o CI é tarefa, e o post espera. Sem `git add`, commit ou push.
