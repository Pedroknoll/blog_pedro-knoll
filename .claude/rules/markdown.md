---
paths:
  - "astro.config.mjs"
  - "src/lib/remark-*.mjs"
  - "src/lib/shiki-code-frame.mjs"
  - "src/lib/code-title.ts"
  - "src/lib/citations.ts"
  - "src/styles/shiki/**"
  - "src/layouts/PostLayout.astro"
---

# Markdown e MDX

O processador e o `pnpm build --force` estão nas Armadilhas de versão do `.claude/CLAUDE.md`.

- **Plugins:** Markdown e MDX têm a mesma lista, na mesma ordem: `remark-math`, `remark-citations`, `remark-reading-time`, `remark-has-code` e `remark-notebook`; no rehype, `rehype-katex`. O `remark-citations` vem depois do `remark-math` e antes do tempo de leitura. Plugin novo entra nas duas listas.
- **Shiki:** fica em `markdown.shikiConfig`, fora do `unified()`. O MDX herda (`extendMarkdownConfig` é `true` por padrão) e não repete `shikiConfig`. Os temas são objetos importados do JSON de `src/styles/shiki/`, sem `with { type: "json" }`, e não nomes. Com `defaultColor: false`, cada token sai só com `--shiki-light` e `--shiki-dark`. O `markdown.syntaxHighlight` fica no padrão.
- **Barra do código:** o transformer `shikiCodeFrame()` envolve o `pre` na moldura com a barra. A meta da cerca chega em `this.options.meta.__raw`, e a regra do `title=` é a função pura `codeTitle` (`src/lib/code-title.ts`).
- **Citações:** o plugin lê o frontmatter cru em `file.data.astro.frontmatter.citations` e chama `applyCitations` (`src/lib/citations.ts`), na ordem de `orderCitations`. O marcador `[@chave]` não é procurado em código, fórmula, HTML cru nem expressão MDX. Chave repetida e `type` inválido falham no schema, antes do plugin; as mensagens estão em `src/lib/citations.ts`.
- **KaTeX:** o CSS entra por import de `katex/dist/katex.min.css` no `PostLayout`, seguido de `src/styles/katex-metric.css` (regra `fontes.md`). A home não o recebe.
