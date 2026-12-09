---
name: post-figura
description: Figuras de um post do blog (degraus 1 a 3) - estática com Figure e as primitivas, em passos com Stepper, explorável com Explorable, ou figura livre (SVG, Svelte local, imagem pronta), cada uma num figs/<Nome>.astro importado no MDX.
disable-model-invocation: true
---

# post-figura

Só por `/post-figura`: a figura num post é decisão do autor. Degraus 1 a 3 de um post em `src/content/posts/<pasta>/` (escada na SPEC §8).

`title`, `summary`, `caption` e as colunas do "Ver dados" vêm do autor, nesta conversa; sem frase provisória. `number` segue a sequência do post, e `name` é único no post.

Leia em `src/components/viz/CLAUDE.md` a "Moldura" (as props do `Figure`) e, para island, o "Contrato". Modelo: "Figuras com moldura" e "Passos e exploráveis" de `src/content/posts/fixture-mdx/index.mdx`. Não use o `IslandProof` nem a seção "Uma figura em dois modos": só servem à fixture.

## Degrau

Com o autor, escolha o degrau mais baixo que mostra o que ele quer (SPEC §8). Proponha e confirme antes de escrever.

1. `Figure` estático, com `Vector`, `Matrix`, `Tensor`, `Arrow` ou `Grid` no slot. O `Figure` é dono do `svg`.
2. `Figure island` com `Stepper client:visible`. O "Ver dados" sai de `stepTable` (`~/lib/viz/steps`).
3. `Figure island` com `Explorable client:visible`. O JSON vem de `data/` (skill `post-dados`), no formato que o `Explorable` lê, e o "Ver dados", de `heatmapTable` (`~/lib/viz/heatmap`).

No modo island, o `Figure` não leva `title`, `summary`, `name`, `width` nem `height`: isso fica no `.svelte`. Sem `client:load`, sem `client:only` e sem `fetch`.

## Arquivo da figura

Cada figura fica em `figs/<Nome>.astro`, com o `Figure` e o desenho dentro, e recebe o número pela prop. O JSON ou o CSV de `data/` e o `.svelte` local se importam nesse arquivo. Datas chegam como string ISO, e o componente converte (SPEC §8). No MDX entram só o import e `<Nome number={n} />`, onde o autor quiser.

Nunca o `Figure` nem SVG no MDX: o Prettier quebra cada `<text>` em linhas, o MDX faz de uma linha solta um `<p>`, o `<p>` fecha o `svg` no navegador, e o `check:svg` reprova o build. A fixture tem o `Figure` no MDX, sem `<text>`: é modelo para as props, não para o lugar.

```astro
---
import Figure from "~/components/viz/Figure.astro";
import Vector from "~/components/viz/Vector.svelte";

const { number } = Astro.props;
---

<Figure number={number} name="…" width={…} height={…} title="…" summary="…" caption="…" data={…}>
  <Vector x={…} y={…} length={4} />
</Figure>
```

## Idioma

A figura serve aos dois idiomas num arquivo só (SPEC §8). O desenho e os dados são um, e o `index.en.mdx` importa o mesmo `figs/<Nome>.astro`.

- O texto fica nos dois idiomas no próprio arquivo, escolhido com `byLocale({ "pt-br": {…}, en: {…} }, Astro.currentLocale)` de `~/i18n/locales`. Isso vale para `caption`, `title`, `summary`, os rótulos que não vêm dos dados e as colunas do "Ver dados".
- O `pt-br` é o texto do autor. O `en` segue a seção "Figuras" da skill `post-traducao`, e a lista de revisão dela vai ao autor ao fim da figura; depois, a `/post-traducao` do post atualiza o `en` quando o `pt-br` mudar.
- O island recebe `locale={toLocale(Astro.currentLocale)}`, e o `stepTable` ou o `heatmapTable` recebe o mesmo `locale`.
- Um rótulo que vem dos dados fica como está.
- Modelo: `src/content/posts/fixture-mdx/figs/Passos.astro`.

## Limites

- Até 1.000 elementos SVG por figura (`tests/e2e/viz.spec.ts`, em todo `[data-viz]` de post publicado).
- Um destaque em `highlight` por figura; `accent` nunca no `svg` (SPEC §8, "Forma").
- Cor só pelas classes dos tokens (`fill-ink`, `stroke-highlight`), sem hex. O `tests/unit/color-tokens.test.ts` não olha a pasta do post: a regra é desta skill e da revisão.
- O `data` do `Figure` é obrigatório. Numa ilustração sem números, o "Ver dados" descreve os elementos, com texto do autor.

## Figura livre

Quando nenhuma primitiva serve, nesta ordem. Um componente em `figs/` continua sendo post, e o build, os checks e o `check:js` alcançam a pasta.

1. **SVG** no próprio `figs/<Nome>.astro`, no slot do `Figure` estático: `<path>`, `<circle>`, `<text>` nas coordenadas de `width` × `height`. A grade e o `role="img"` são do `Figure`. Zero JS.
2. **`figs/<Nome>.svelte`**. Sem `client:*`: `<svelte:options namespace="svg" />` e um `<g>` dentro do `Figure` estático, como as primitivas. Com `client:visible`: o `.svelte` é dono do `svg`, dentro do `Figure island`, e segue o "Contrato" de `src/components/viz/CLAUDE.md`.
3. **Imagem pronta**, SVG ou PNG em `figs/`, com o `<Image>` de `astro:assets` dentro do `Figure island` e alt do autor. Último recurso: cores e fontes ficam fixas, e o texto da imagem só chega ao leitor de tela pelo alt.

```astro
---
import { Image } from "astro:assets";
import Figure from "~/components/viz/Figure.astro";
import desenho from "./desenho.svg";

const { number } = Astro.props;
---

<Figure island number={number} caption="…" data={{ columns: ["…"], rows: [["…"]] }}>
  <Image src={desenho} alt="alt do autor" />
</Figure>
```

O mesmo desenho num segundo post vira primitiva em `src/components/viz/`: isso é tarefa.

## Antes de gravar

`pnpm exec prettier --write src/content/posts/<pasta>`, `pnpm exec eslint src/content/posts/<pasta>` e `pnpm astro check`; com `.svelte` local, em seguida `pnpm check:svelte`.

## Onde parar

Só arquivos dentro da pasta do post (RNF-14). Mudar uma primitiva, o `Figure` ou outro arquivo de `src/components/viz/` é tarefa, e o post espera. Sem `git add`, commit ou push.
