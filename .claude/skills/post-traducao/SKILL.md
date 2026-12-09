---
name: post-traducao
description: Traduz um post do blog pk.log para o inglês - cria ou atualiza o index.en.md(x) da pasta (title, description, coverAlt, apêndices e corpo) e o bloco en das figuras de figs/, na voz em inglês da BRAND §10, com o sourceHash do original; copia código, math, imports, props técnicas e citações; termina com a lista do que o autor revisa.
disable-model-invocation: true
---

# post-traducao

Só por `/post-traducao <pasta>`: traduzir é decisão do autor, e a tradução é revisada por ele (ADR-08). Trabalha em `src/content/posts/<pasta>/`, na trilha Post (RNF-14). O original em pt-BR é a fonte: a skill não o muda.

Antes, leia a BRAND §10: a subseção "Em inglês" e, em "Microtextos", os termos fixos da marca (caderno é `notebook`, bancada é `bench`). O modelo de par é `src/content/posts/fixture-mdx/` (`index.mdx` e `index.en.mdx`, mais `figs/Passos.astro`).

## Criar ou atualizar

O original é o `index.md` ou o `index.mdx` da pasta, e a tradução é o `index.en.md` ou o `index.en.mdx`, com a mesma extensão (outra quebra o build).

- **Sem tradução:** traduza tudo, pelas seções abaixo.
- **Com tradução e o `sourceHash` igual ao SHA-256 do original:** está em dia. Pare e diga, a não ser que o autor peça revisão.
- **Com o hash diferente (desatualizada):** atualize só o que mudou, em "Atualizar".

Traduza quando o original estiver pronto: qualquer mudança nele, até do Prettier, deixa a tradução desatualizada.

## Frontmatter

Só o que se traduz (SPEC §6), na ordem e na forma do original, com o `sourceHash` depois do `coverAlt` (ou da `description`). Qualquer outro campo (`pubDate`, `updatedDate`, `kind`, `tags`, `cover`, `draft`, `canonical`) quebra o build: vem do original.

- `title`: até 90 caracteres, em sentence case, verbo ou coisa concreta + condição real.
- `description`: de 50 a 160 caracteres. Mostre a contagem dos dois.
- `coverAlt`: obrigatório quando o original tem `cover`.
- `citations`: copiadas do original, item por item e sem tradução, porque o título de uma obra não se traduz. Isso vale para `venue` e `title` em português.
- `appendices`: `title` e `paragraphs` traduzidos, na mesma ordem.
- `sourceHash`: o último passo, em "Hash".

## Corpo

A mesma estrutura do original: os mesmos títulos nos mesmos níveis (o índice da RF-26 sai deles), os mesmos parágrafos, listas, Callouts e figuras, na mesma ordem. É a mesma pessoa falando inglês, e não a frase vertida palavra por palavra (BRAND §10).

**Traduz:** a prosa, os títulos, os itens de lista, o texto dos links, o `alt` das imagens, o conteúdo e o `value` do `Callout`, e as props de texto dos componentes escritos no MDX: `title`, `summary`, `caption` e o texto de `data` (colunas e linhas que o autor escreveu). Números no formato do inglês: `0.61`, `12,000`, `16 GB`, `61%`.

**Copia como está:**

- Blocos de código, com os comentários e a meta da cerca (`title=`), e código inline.
- Fórmulas, `$…$` e `$$…$$`.
- `import` e `export`, os nomes dos componentes e as props técnicas: `number`, `name`, `variant`, `width`, `height`, `rows`, `cols`, `dimension`, `src`, `gpu`, `client:*` e as expressões entre chaves.
- Os marcadores `[@chave]`, no mesmo ponto da frase.
- As URLs externas.
- A chamada do `<Notebook>`: o caderno fica em pt-BR, e a interface em inglês já avisa o leitor.

**Acrescenta só o idioma:** o island chamado no MDX recebe `locale="en"`, e o `stepTable` e o `heatmapTable` recebem `"en"` como último argumento (modelo: o `Explorable` e o `IslandProof` do `index.en.mdx` da `fixture-mdx`).

**Links internos:** um link para outro post vira `/en/blog/<slug>/` quando a pasta de destino tem `index.en.md(x)`; sem ela, fica o link em pt-BR, e ele entra na lista de revisão. Os outros segmentos seguem o mapa de `src/lib/routes.ts` (`/artigos/` vira `/en/articles/`). Uma âncora para um título do próprio post muda com o título traduzido: confira o `id` no HTML do build.

## Figuras

Cada `figs/<Nome>.astro` que o original importa serve aos dois idiomas num arquivo só (SPEC §8), e o `index.en.mdx` importa o mesmo arquivo.

- O texto da figura fica em `byLocale({ "pt-br": {…}, en: {…} }, Astro.currentLocale)`: preencha ou atualize o bloco `en`, com as mesmas chaves do `pt-br`. O `pt-br` fica intacto, byte a byte.
- Uma figura com o texto em pt-BR solto no arquivo passa a usar o `byLocale`, no modelo de `figs/Passos.astro`; o island recebe `locale={toLocale(Astro.currentLocale)}`, e o `stepTable` ou o `heatmapTable`, o mesmo `locale`.
- Um `.svelte` de `figs/` recebe o texto por props; o desenho não muda.
- Um rótulo que vem dos dados (de `data/` ou de `raw/`) fica como está, e entra na lista de revisão. Nada em `data/` se edita: as saídas são geradas.

## Atualizar

1. Ache o commit do original de que a tradução saiu, pelo `sourceHash` gravado:

   ```sh
   f=src/content/posts/<pasta>/index.mdx; h=<sourceHash da tradução>
   for c in $(git log --format=%H -- "$f"); do
     [ "$(git show "$c:$f" | shasum -a 256 | cut -d' ' -f1)" = "$h" ] && echo "$c" && break
   done
   ```

2. `git diff <commit> -- src/content/posts/<pasta>/index.mdx src/content/posts/<pasta>/figs` mostra o que mudou. Traduza só esses trechos e mantenha o resto do inglês como está: o autor pode tê-lo revisado.
3. Sem commit com o hash (a tradução saiu de uma versão nunca commitada), compare o original com a tradução trecho por trecho e refaça só o que diverge; diga isso na lista de revisão.

## Hash

Por último, com o original no estado final: o SHA-256 dos bytes do original, em hex minúsculo, no `sourceHash`.

```sh
shasum -a 256 src/content/posts/<pasta>/index.mdx | cut -d' ' -f1
```

## Antes de gravar

- `pnpm exec prettier --write` na tradução e nas figuras tocadas, nunca no original (mudaria o hash).
- `pnpm exec eslint src/content/posts/<pasta>` e `pnpm astro check`; com `.svelte` em `figs/`, em seguida `pnpm check:svelte`.
- `SHOW_DRAFTS=true pnpm build` (numa fixture, `SHOW_FIXTURES=true pnpm build`) e `ls dist/en/blog/<pasta>/index.html`.
- `pnpm check:translations` sem aviso para a pasta.

## Lista de revisão

Ao fim, na conversa e não no arquivo, o que o autor revisa, com o trecho em pt-BR e a escolha em inglês:

- **Termos:** cada termo técnico traduzido ou mantido, e onde é explicado na primeira vez.
- **Rótulos que vêm dos dados**, por figura, que ficaram como estão.
- **Trechos ambíguos:** onde o original admite mais de uma leitura, ou onde a frase em inglês se afastou da estrutura do original.
- **Links:** os internos que ficaram em pt-BR (post sem tradução) e as âncoras que mudaram.
- **Citações** com `title` ou `venue` em português, copiadas sem tradução.
- A contagem do `title` e da `description`.
- Um erro que a tradução revelou no original (frase quebrada, número que não fecha): aponte, sem corrigir.

## Onde parar

Só arquivos dentro da pasta do post (RNF-14), e nunca o original, os cadernos nem `data/`. Uma tradução que pede mudança fora da pasta (um texto de componente, o schema) é tarefa, e a tradução espera. Sem `git add`, commit ou push.
