import { describe, expect, it } from "vitest";

import {
  kindCounts,
  kindListings,
  postsWithKind,
  type Kind,
} from "../../src/lib/kind";
import { selectPublished } from "../../src/lib/published";

describe("kind", () => {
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

  it("lista de cada tipo existe sempre, vazia sem post do tipo", () => {
    const posts = [
      { id: "a", data: { kind: "article" as Kind } },
      { id: "a2", data: { kind: "article" as Kind } },
    ];
    expect(
      kindListings(posts).map(({ kind, posts }) => ({
        kind,
        ids: posts.map((post) => post.id),
      })),
    ).toEqual([
      { kind: "article", ids: ["a", "a2"] },
      { kind: "prototype", ids: [] },
    ]);
    expect(kindListings([])).toEqual([
      { kind: "article", posts: [] },
      { kind: "prototype", posts: [] },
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
