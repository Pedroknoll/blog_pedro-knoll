import { describe, expect, it } from "vitest";

import { resolveReadingList } from "../../src/lib/reading-list";

const posts = [
  {
    id: "2026-10-por-que-este-blog",
    data: {
      title: "Por que este blog existe",
      pubDate: new Date("2026-10-16"),
    },
  },
  {
    id: "2026-10-como-o-blog-e-feito",
    data: {
      title: "Como o blog é feito",
      pubDate: new Date("2026-10-16"),
    },
  },
];

describe("resolveReadingList", () => {
  it("mantém a ordem, mistura post e externo, tira o slug não publicado e usa o domínio sem www.", () => {
    expect(
      resolveReadingList(
        [
          { slug: "2026-10-por-que-este-blog" },
          { href: "https://www.exemplo.com/texto", title: "Título do texto" },
          { slug: "nao-publicado" },
          {
            href: "https://outro.exemplo.com/a",
            title: "Com fonte",
            source: "Outro",
          },
          { slug: "2026-10-como-o-blog-e-feito" },
        ],
        posts,
      ),
    ).toEqual([
      {
        kind: "post",
        slug: "2026-10-por-que-este-blog",
        title: "Por que este blog existe",
        date: new Date("2026-10-16"),
      },
      {
        kind: "external",
        href: "https://www.exemplo.com/texto",
        title: "Título do texto",
        source: "exemplo.com",
      },
      {
        kind: "external",
        href: "https://outro.exemplo.com/a",
        title: "Com fonte",
        source: "Outro",
      },
      {
        kind: "post",
        slug: "2026-10-como-o-blog-e-feito",
        title: "Como o blog é feito",
        date: new Date("2026-10-16"),
      },
    ]);
  });

  it("recusa http:", () => {
    expect(() =>
      resolveReadingList(
        [{ href: "http://exemplo.com/texto", title: "Texto" }],
        [],
      ),
    ).toThrow("Leitura externa precisa de https: http://exemplo.com/texto");
  });
});
