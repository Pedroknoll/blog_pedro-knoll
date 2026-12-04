---
name: post-prosa
description: Blocos de texto de um post do blog (degrau 0). Callout (note, caution, result), bloco de código com title=, fórmula KaTeX dentro do teto de fontes, imagem com alt, citações com tipo e o marcador [@chave], e apêndices. Use ao escrever ou revisar o index.mdx de um post em src/content/posts/.
paths:
  - "src/content/posts/**"
---

# post-prosa

Degrau 0 de um post em `src/content/posts/<pasta>/` (escada na SPEC §8). O texto que vai para a página (título, descrição, conteúdo do Callout, alt, citação) vem do autor, nesta conversa, e entra onde ele disser. Sem frase provisória.

## Callout

`import Callout from "~/components/ui/Callout.astro";`

`variant`: `note` (Nota de bancada), `caution` (Cuidado) ou `result` (Resultado, com `value` opcional; RF-22). Linha em branco antes e depois do conteúdo. Modelo: os três Callouts de `src/content/posts/fixture-mdx/index.mdx`, antes de "Figuras com moldura".

```mdx
<Callout variant="note">

Texto do autor.

</Callout>
```

## Código

Cerca com a linguagem. Para o nome do arquivo na barra, `title=<arquivo>`, como `title=dobro.ts` em `src/content/posts/fixture-md/index.md` (RF-06).

## Fórmula

`$…$` na linha e `$$…$$` em bloco. `\sum` inline, `\mathbf` e `\mathbb` cabem no teto de fontes do KaTeX (SPEC §9). Se o autor pedir `\mathcal`, `\textit`, um delimitador alto (`\left…\right`) ou outra família do KaTeX, pare e avise: outro arquivo de fonte pede tarefa nova.

## Imagem

Arquivo em `figs/`, sempre com alt do autor.

## Citações e apêndices

`citations` e `appendices` ficam no frontmatter (SPEC §6). `citations` lista tudo o que o post cita, direta ou indiretamente. Cada item tem `key`, `type`, `authors`, `title`, `year`, `venue` e `url`; o `type` é um de `model`, `dataset`, `paper`, `article`, `course` e `video` (no fim do post: Modelos, Datasets, Papers, Textos, Cursos, Vídeos). Ex.: um modelo do Hugging Face leva `authors: [<org>]` e `venue: Hugging Face`; um vídeo, `venue: YouTube`.

No texto, `[@chave]` é opcional; duas seguidas, `[@a] [@b]`. O número segue a lista agrupada por tipo, e não a ordem do frontmatter.

Quebram o build: chave citada sem citação, citação dentro de link, chave repetida, `type` ausente ou fora da lista (RF-04; mensagens em `src/lib/citations.ts`).

## Antes de gravar

Ênfase com `_…_` (o Prettier reprova `*…*`). Link interno com barra final (SPEC §6). Depois, `pnpm exec prettier --write src/content/posts/<pasta>`.

## Onde parar

Só arquivos dentro da pasta do post (RNF-14). Mudar o `Callout.astro`, um plugin remark ou o teto de fontes é tarefa, e o post espera. Sem `git add`, commit ou push.
