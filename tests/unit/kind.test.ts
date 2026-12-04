import { describe, expect, it } from "vitest";

import {
  KINDS,
  KIND_SLUGS,
  kindCounts,
  postsWithKind,
  type Kind,
} from "../../src/lib/kind";
import { selectPublished } from "../../src/lib/published";

const slugPattern = /^[a-z0-9-]+$/;

describe("kind", () => {
  it("slugs únicos e no padrão", () => {
    const slugs = KINDS.map((kind) => KIND_SLUGS[kind]);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(slugPattern);
  });

  it("contagem na ordem de KINDS e sem o tipo vazio", () => {
    const posts = [
      { data: { kind: "prototype" as Kind } },
      { data: { kind: "article" as Kind } },
      { data: { kind: "article" as Kind } },
    ];
    expect(kindCounts(posts)).toEqual([
      { kind: "article", count: 2 },
      { kind: "prototype", count: 1 },
    ]);
    expect(kindCounts([{ data: { kind: "article" as Kind } }])).toEqual([
      { kind: "article", count: 1 },
    ]);
  });

  it("tipo só com rascunho fica de fora da publicação", () => {
    const entries = [
      {
        id: "artigo",
        data: {
          kind: "article" as Kind,
          draft: false,
          pubDate: new Date("2026-01-02"),
        },
      },
      {
        id: "rascunho",
        data: {
          kind: "prototype" as Kind,
          draft: true,
          pubDate: new Date("2026-01-03"),
        },
      },
    ];
    expect(kindCounts(selectPublished(entries, false))).toEqual([
      { kind: "article", count: 1 },
    ]);
    expect(kindCounts(selectPublished(entries, true))).toEqual([
      { kind: "article", count: 1 },
      { kind: "prototype", count: 1 },
    ]);
  });

  it("filtra o tipo e preserva a ordem", () => {
    const posts = [
      { id: "a", data: { kind: "article" as Kind } },
      { id: "p", data: { kind: "prototype" as Kind } },
      { id: "a2", data: { kind: "article" as Kind } },
    ];
    expect(postsWithKind(posts, "article").map((post) => post.id)).toEqual([
      "a",
      "a2",
    ]);
  });
});
