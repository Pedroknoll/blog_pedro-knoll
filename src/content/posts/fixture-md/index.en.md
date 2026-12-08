---
title: "Markdown fixture"

description: "Test post in Markdown, with nested headings, code, a formula, citations and an appendix."

coverAlt: "Black background with text"

sourceHash: "2f4badfc4b4b67111175db727ca20f065eae7d6aaa60c9d46c2928756352bfe5"

citations:
  - key: chave-a
    type: video
    authors:
      - Ada Lovelace
      - Grace Hopper
    title: Notas sobre a fixture
    year: 2000
    venue: Caderno de prova
    url: https://example.com/chave-a
  - key: chave-b
    type: paper
    authors:
      - Alan Turing
    title: Segunda nota da fixture
    year: 2000
    venue: Caderno de prova
    url: https://example.com/chave-b

appendices:
  - title: Fixture notes
    paragraphs:
      - An in-text citation is a number in square brackets. The number follows the order of the list at the end of the post, grouped by type, and the link goes to the item.
---

This post exercises the published Markdown: headings, code, a formula and a citation.

## Section layer

The first citation goes in this layer [@chave-a].

### Middle layer

The second citation goes in this layer [@chave-b].

#### Detail layer

The detail sits at this fourth level, after the third.

```ts title=double.ts
function double(n: number): number {
  return n * 2;
}
```

To generate the site, one command is enough:

```sh
pnpm build
```

The sum of the squares of $x_i$ is the squared norm:

$$
\sum_{i=1}^{n} x_i^2 = \lVert x \rVert^2
$$
