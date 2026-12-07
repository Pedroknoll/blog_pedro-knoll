import { describe, expect, it } from "vitest";
import { collectTags, postsWithTag, sortedTags } from "../../src/lib/tags";

type Entry = { id: string; data: { tags: string[] } };

function entry(id: string, tags: string[]): Entry {
  return { id, data: { tags } };
}

describe("collectTags", () => {
  it("U3 tag compartilhada aparece uma vez", () => {
    expect(
      collectTags([
        entry("a", ["comum", "alfa"]),
        entry("b", ["comum", "beta"]),
      ]),
    ).toEqual(["alfa", "beta", "comum"]);
  });
});

describe("postsWithTag", () => {
  it("U7 devolve os posts da tag na ordem de entrada", () => {
    const posts = [
      entry("c", ["nlp"]),
      entry("a", ["outra"]),
      entry("b", ["nlp", "ml"]),
    ];

    expect(postsWithTag(posts, "nlp").map((post) => post.id)).toEqual([
      "c",
      "b",
    ]);
  });
});

describe("sortedTags", () => {
  it("junta as tags sem repetir, em ordem", () => {
    expect(sortedTags([["mdx", "fixture"], ["fixture", "math"], []])).toEqual([
      "fixture",
      "math",
      "mdx",
    ]);
  });
});
