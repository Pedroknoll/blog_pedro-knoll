import { describe, expect, it } from "vitest";

import { translationSchema } from "../../src/lib/post-schema";
import { localizePost, pairTranslations } from "../../src/lib/translations";

const hash = "a".repeat(64);

const valid = {
  title: "Markdown fixture",
  description:
    "Test post in Markdown, with nested headings, code, a formula, citations and an appendix.",
  sourceHash: hash,
};

describe("translationSchema", () => {
  it("aceita só os campos traduzidos e o sourceHash", () => {
    const parsed = translationSchema.parse({ ...valid, coverAlt: "Black" });
    expect(parsed).toEqual({
      ...valid,
      coverAlt: "Black",
      appendices: [],
      citations: [],
    });
  });

  it.each([
    ["pubDate", "2026-01-01"],
    ["updatedDate", "2026-01-02"],
    ["kind", "article"],
    ["tags", ["nlp"]],
    ["cover", "./cover.png"],
    ["draft", false],
    ["canonical", "https://example.com/"],
  ])("recusa %s, que vem do original", (field, value) => {
    expect(
      translationSchema.safeParse({ ...valid, [field]: value }).success,
    ).toBe(false);
  });

  it.each([
    ["ausente", undefined],
    ["curto", "a".repeat(63)],
    ["longo", "a".repeat(65)],
    ["fora de hex", `${"a".repeat(63)}g`],
    ["maiúsculo", "A".repeat(64)],
  ])("recusa sourceHash %s", (_name, sourceHash) => {
    expect(translationSchema.safeParse({ ...valid, sourceHash }).success).toBe(
      false,
    );
  });
});

type Original = {
  id: string;
  filePath: string;
  data: { draft: boolean; cover?: string };
};
type Translation = {
  id: string;
  filePath: string;
  data: { coverAlt?: string };
};

function original(id: string, file = "index.mdx", cover?: string): Original {
  return {
    id,
    filePath: `src/content/posts/${id}/${file}`,
    data: cover ? { draft: false, cover } : { draft: false },
  };
}

function draft(id: string): Original {
  return { ...original(id), data: { draft: true } };
}

function translation(
  id: string,
  file = "index.en.mdx",
  coverAlt?: string,
): Translation {
  return {
    id,
    filePath: `src/content/posts/${id}/${file}`,
    data: coverAlt ? { coverAlt } : {},
  };
}

describe("pairTranslations", () => {
  it("monta o par pelo id e aceita rascunho sem tradução", () => {
    const pair = translation("a");
    const pairs = pairTranslations([original("a"), draft("b")], [pair]);
    expect([...pairs.entries()]).toEqual([["a", pair]]);
  });

  it("quebra com post publicado sem tradução, citando a pasta", () => {
    expect(() =>
      pairTranslations([original("a"), original("b")], [translation("a")]),
    ).toThrow(
      "Post publicado sem tradução na pasta b: src/content/posts/b/index.mdx tem draft: false e não tem index.en.mdx. Traduza-o ou marque draft: true.",
    );
  });

  it("pede a tradução com a extensão do original", () => {
    expect(() => pairTranslations([original("a", "index.md")], [])).toThrow(
      "não tem index.en.md.",
    );
  });

  it("quebra com tradução sem original, citando a pasta", () => {
    expect(() => pairTranslations([original("a")], [translation("b")])).toThrow(
      "Tradução sem original: src/content/posts/b/index.en.mdx não tem index.md nem index.mdx na pasta b.",
    );
  });

  it("quebra com extensão diferente da do original", () => {
    expect(() =>
      pairTranslations([original("a")], [translation("a", "index.en.md")]),
    ).toThrow(
      "Tradução com extensão diferente da do original na pasta a: src/content/posts/a/index.en.md, e o original é src/content/posts/a/index.mdx. Use index.en.mdx.",
    );
  });

  it("quebra sem coverAlt quando o original tem cover", () => {
    expect(() =>
      pairTranslations(
        [original("a", "index.md", "./cover.png")],
        [translation("a", "index.en.md")],
      ),
    ).toThrow(
      "Tradução sem coverAlt na pasta a: o original tem cover, e src/content/posts/a/index.en.md precisa do coverAlt em inglês.",
    );
  });

  it("aceita o coverAlt quando o original tem cover", () => {
    const pair = translation("a", "index.en.md", "Black");
    expect(
      pairTranslations([original("a", "index.md", "./cover.png")], [pair]).get(
        "a",
      ),
    ).toBe(pair);
  });
});

describe("localizePost", () => {
  const post = {
    id: "a",
    filePath: "src/content/posts/a/index.mdx",
    rendered: { html: "<p>pt</p>" },
    data: {
      title: "Título",
      description: "Descrição",
      pubDate: new Date("2026-01-01T00:00:00.000Z"),
      kind: "article",
      tags: ["nlp"],
      cover: "./cover.png",
      coverAlt: "Pontos",
      draft: false,
      appendices: [{ title: "Apêndice", paragraphs: ["Texto"] }],
      citations: [],
    },
  };
  const english = {
    id: "a",
    filePath: "src/content/posts/a/index.en.mdx",
    rendered: { html: "<p>en</p>" },
    data: {
      title: "Title",
      description: "Description",
      coverAlt: "Points",
      appendices: [{ title: "Appendix", paragraphs: ["Text"] }],
      citations: [],
      sourceHash: hash,
    },
  };

  it("usa a entrada da tradução com os campos do original por baixo", () => {
    const localized = localizePost(post, english);
    expect(localized.id).toBe("a");
    expect(localized.filePath).toBe(english.filePath);
    expect(localized.rendered).toBe(english.rendered);
    expect(localized.data).toEqual({
      ...post.data,
      title: "Title",
      description: "Description",
      coverAlt: "Points",
      appendices: [{ title: "Appendix", paragraphs: ["Text"] }],
    });
    expect(localized.data).not.toHaveProperty("sourceHash");
  });
});
