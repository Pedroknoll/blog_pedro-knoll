---
name: post-prosa
description: Blocos de texto de um post do blog (degrau 0). Callout (note, caution, result), bloco de código com title=, fórmula KaTeX dentro do teto de fontes, imagem com alt, citações com tipo e o marcador [@chave], e apêndices. Use ao escrever ou revisar o index.mdx de um post em src/content/posts/.
paths:
  - "src/content/posts/**"
---

# post-prosa

Degrau 0 de um post em `src/content/posts/<pasta>/`. A escada está na SPEC §8.

O texto que vai para a página (título, descrição, conteúdo do Callout, alt, citação) vem do autor, nesta conversa, e entra onde ele disser. Sem frase provisória. Só arquivos dentro da pasta do post (RNF-14). Sem `git add`, commit ou push.

## Callout

`import Callout from "~/components/ui/Callout.astro";`

`variant`: `note` (Nota de bancada), `caution` (Cuidado) ou `result` (Resultado). No `result`, `value` é opcional (RF-22). Linha em branco antes e depois do conteúdo. Modelo: os três Callouts de `src/content/posts/fixture-mdx/index.mdx`, antes de "Figuras com moldura".

```mdx
<Callout variant="note">

Texto do autor.

</Callout>
```

## Código

Cerca com a linguagem. Se o autor quiser o nome do arquivo na barra, `title=<arquivo>`, como `title=dobro.ts` em `src/content/posts/fixture-md/index.md` (RF-06).

````md
```ts title=arquivo.ts
```
````

## Fórmula

`$…$` na linha e `$$…$$` em bloco. O teto do KaTeX está na SPEC §9. `\sum` inline, `\mathbf` e `\mathbb` cabem no teto. Se o autor pedir `\mathcal`, `\textit`, um delimitador alto (`\left…\right`) ou outra família do KaTeX, pare e avise: outro arquivo de fonte pede tarefa nova.

## Imagem

Arquivo em `figs/`, sempre com alt. O alt é do autor.

## Citações e apêndices

`citations` e `appendices` ficam no frontmatter (SPEC §6). `citations` lista tudo o que o post cita, direta ou indiretamente; cada item tem `key`, `type`, `authors`, `title`, `year`, `venue` e `url`. O `type` é um de `model`, `dataset`, `paper`, `article`, `course` e `video` (no fim do post: Modelos, Datasets, Papers, Textos, Cursos, Vídeos). Ex.: um modelo do Hugging Face leva `authors: [<org>]` e `venue: Hugging Face`; um vídeo, `venue: YouTube`.

No texto, `[@chave]` é opcional. Duas seguidas: `[@a] [@b]`. O número segue a lista agrupada por tipo, e não a ordem do frontmatter.

Quebram o build: chave citada sem citação, citação dentro de link, chave repetida, `type` ausente ou fora da lista. A regra está na SPEC RF-04, e as mensagens, em `src/lib/citations.ts`.

## Antes de gravar

Ênfase com `_…_`. O Prettier reprova `*…*`. Link interno com barra final (SPEC §6).

`pnpm exec prettier --write src/content/posts/<pasta>`

O `.prettierignore` já tira `data/` e `__marimo__/`.

## Onde parar

Mudar `src/components/ui/Callout.astro`, um plugin remark ou o teto de fontes não é post: é tarefa, e o post espera. Sem commit.
