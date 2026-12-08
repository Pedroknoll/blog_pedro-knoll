import { describe, expect, it } from "vitest";
import {
  byNewest,
  postsGlobPattern,
  selectPublished,
  shouldShowDrafts,
  shouldShowFixtures,
  translationsGlobPattern,
} from "../../src/lib/published";

type Entry = { id: string; data: { draft: boolean; pubDate: Date } };

function entry(id: string, draft: boolean, iso: string): Entry {
  return { id, data: { draft, pubDate: new Date(iso) } };
}

describe.each([
  ["shouldShowDrafts", shouldShowDrafts],
  ["shouldShowFixtures", shouldShowFixtures],
])("%s", (_name, flag) => {
  it.each([
    ["true", true],
    [undefined, false],
    ["", false],
    ["false", false],
    ["TRUE", false],
    ["1", false],
  ])("%j dá %s", (value, expected) => {
    expect(flag(value)).toBe(expected);
  });
});

describe("postsGlobPattern", () => {
  it("com a flag, inclui todas as pastas", () => {
    expect(postsGlobPattern(true)).toBe("**/index.{md,mdx}");
  });

  it("sem a flag, nega fixture-*", () => {
    expect(postsGlobPattern(false)).toEqual([
      "**/index.{md,mdx}",
      "!fixture-*/**",
    ]);
  });
});

describe("translationsGlobPattern", () => {
  it("com a flag, inclui todas as pastas", () => {
    expect(translationsGlobPattern(true)).toBe("**/index.en.{md,mdx}");
  });

  it("sem a flag, nega fixture-*", () => {
    expect(translationsGlobPattern(false)).toEqual([
      "**/index.en.{md,mdx}",
      "!fixture-*/**",
    ]);
  });
});

describe("selectPublished", () => {
  const entries = [
    entry("b", false, "2026-01-01T00:00:00.000Z"),
    entry("a", false, "2026-01-01T00:00:00.000Z"),
    entry("c", true, "2026-06-01T00:00:00.000Z"),
  ];

  it("com false, remove rascunhos e ordena por data e id", () => {
    expect(selectPublished(entries, false).map((item) => item.id)).toEqual([
      "a",
      "b",
    ]);
  });

  it("com true, mantém rascunhos e ordena por data e id", () => {
    expect(selectPublished(entries, true).map((item) => item.id)).toEqual([
      "c",
      "a",
      "b",
    ]);
  });

  it("não altera o array recebido", () => {
    const input = [
      entry("b", false, "2026-01-01T00:00:00.000Z"),
      entry("a", false, "2026-06-01T00:00:00.000Z"),
    ];
    const idsBefore = input.map((item) => item.id);

    selectPublished(input, true);

    expect(input.map((item) => item.id)).toEqual(idsBefore);
  });
});

describe("byNewest", () => {
  it("a data mais recente vem antes, em número ou em data ISO", () => {
    expect(byNewest({ date: 2, slug: "a" }, { date: 1, slug: "b" })).toBe(-1);
    expect(
      byNewest(
        { date: "2026-01-01", slug: "a" },
        { date: "2026-02-01", slug: "b" },
      ),
    ).toBe(1);
  });

  it("na mesma data, o slug em ordem crescente", () => {
    const same = "2026-01-01";
    expect(byNewest({ date: same, slug: "a" }, { date: same, slug: "b" })).toBe(
      -1,
    );
    expect(byNewest({ date: same, slug: "b" }, { date: same, slug: "a" })).toBe(
      1,
    );
    expect(byNewest({ date: same, slug: "a" }, { date: same, slug: "a" })).toBe(
      0,
    );
  });
});
