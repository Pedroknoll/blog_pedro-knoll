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

- **Processador:** Markdown e MDX passam pelo mesmo `unified()` de `@astrojs/markdown-remark`, com a mesma lista de plugins na mesma ordem: `remark-math`, `remark-citations`, `remark-reading-time`, `remark-has-code` e `remark-notebook`; no rehype, `rehype-katex`. O `remark-citations` vem depois do `remark-math` e antes do tempo de leitura. Plugin novo entra nas duas listas.
- **Shiki:** fica em `markdown.shikiConfig`, fora do `unified()`; o MDX herda (`extendMarkdownConfig` é `true` por padrão) e não repete `shikiConfig`. Os temas são objetos importados do JSON (`src/styles/shiki/`), sem `with { type: "json" }`, e não nomes. Com `defaultColor: false`, cada token sai só com `--shiki-light` e `--shiki-dark`. `markdown.syntaxHighlight` fica no padrão.
- **Barra do código:** o transformer `shikiCodeFrame()` envolve o `pre` na moldura com a barra; a meta da cerca chega em `this.options.meta.__raw`, e a regra do `title=` é a função pura `codeTitle` (`src/lib/code-title.ts`).
- **Citações:** o plugin lê o frontmatter cru em `file.data.astro.frontmatter.citations` e chama `applyCitations` (`src/lib/citations.ts`); a ordem é a de `orderCitations`. O marcador `[@chave]` não é procurado em código, fórmula, HTML cru nem expressão MDX. Chave repetida e `type` inválido falham no schema, antes do plugin; as mensagens estão em `src/lib/citations.ts`.
- **KaTeX:** o CSS entra por import de `katex/dist/katex.min.css` no `PostLayout`, seguido de `src/styles/katex-metric.css` (`.claude/rules/fontes.md`). A home não o recebe.
- Depois de mudar um plugin ou uma dependência do pipeline, `pnpm build --force` (o content layer guarda o HTML dos `.md`).
