import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";

import { staleTranslations } from "../../scripts/lib/translations-hash";

const encode = (text: string) => new TextEncoder().encode(text);
const sha256 = (bytes: Uint8Array) =>
  createHash("sha256").update(bytes).digest("hex");

const folder = "src/content/posts/2026-10-post";
const mdxBytes = encode("---\ntitle: Post\n---\n\nTexto.\n");
const mdBytes = encode("---\ntitle: Nota\n---\n\nOutro texto.\n");

function english(hash: string): Uint8Array {
  return encode(`---\ntitle: "Post"\nsourceHash: "${hash}"\n---\n\nText.\n`);
}

function reader(files: Record<string, Uint8Array>) {
  return (file: string) => files[file];
}

describe("staleTranslations", () => {
  it("não acusa nada com o hash igual ao do original", () => {
    const files = {
      [`${folder}/index.mdx`]: mdxBytes,
      [`${folder}/index.en.mdx`]: english(sha256(mdxBytes)),
    };
    expect(staleTranslations(Object.keys(files), reader(files))).toEqual([]);
  });

  it("acusa a tradução com o hash diferente do original", () => {
    const old = sha256(encode("versão antiga"));
    const files = {
      [`${folder}/index.mdx`]: mdxBytes,
      [`${folder}/index.en.mdx`]: english(old),
    };
    expect(staleTranslations(Object.keys(files), reader(files))).toEqual([
      {
        file: `${folder}/index.en.mdx`,
        original: `${folder}/index.mdx`,
        recorded: old,
        actual: sha256(mdxBytes),
      },
    ]);
  });

  it("compara com o original da mesma extensão, pelos bytes", () => {
    const files = {
      [`${folder}/index.md`]: mdBytes,
      [`${folder}/index.en.md`]: english(sha256(mdxBytes)),
    };
    expect(
      staleTranslations(Object.keys(files), reader(files)).map(
        (item) => item.original,
      ),
    ).toEqual([`${folder}/index.md`]);
  });

  it("ignora o que o build já reprova: sem original ou sem hash válido", () => {
    const files = {
      [`${folder}/index.en.mdx`]: english(sha256(mdxBytes)),
      "src/content/posts/outro/index.md": mdBytes,
      "src/content/posts/outro/index.en.md": english("curto"),
    };
    expect(staleTranslations(Object.keys(files), reader(files))).toEqual([]);
  });

  it("só olha index.en.md(x) na pasta do post", () => {
    const files = {
      [`${folder}/index.mdx`]: mdxBytes,
      [`${folder}/figs/index.en.mdx`]: english(sha256(mdBytes)),
      [`${folder}/notas.en.mdx`]: english(sha256(mdBytes)),
    };
    expect(staleTranslations(Object.keys(files), reader(files))).toEqual([]);
  });
});
