import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  missingPosts,
  publishedPostSlugs,
} from "../../scripts/lib/lighthouse-guard";

let root: string;

function post(folder: string, file: string, frontmatter: string) {
  mkdirSync(path.join(root, folder), { recursive: true });
  writeFileSync(
    path.join(root, folder, file),
    `---\ntitle: "x"\n${frontmatter}---\n\nCorpo.\n`,
  );
}

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "lighthouse-guard-"));
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe("publishedPostSlugs [RNF-01]", () => {
  it("lista os posts publicados, sem fixture e sem rascunho", () => {
    post("2026-10-b", "index.mdx", "draft: false\n");
    post("2026-10-a", "index.md", "");
    post("2026-10-rascunho", "index.md", "draft: true\n");
    post("fixture-md", "index.md", "");
    post("2026-10-so-ingles", "index.en.md", "");
    writeFileSync(path.join(root, "LICENSE"), "texto");
    expect(publishedPostSlugs(root)).toEqual(["2026-10-a", "2026-10-b"]);
  });

  it("sem post nenhum, a lista é vazia", () => {
    post("fixture-md", "index.md", "");
    expect(publishedPostSlugs(root)).toEqual([]);
  });
});

describe("missingPosts [RNF-01]", () => {
  it("aponta o post publicado que o dist/ não tem", () => {
    expect(missingPosts(["a", "b"], ["a"])).toEqual(["b"]);
    expect(missingPosts(["a"], [])).toEqual(["a"]);
  });

  it("zero posts no disco e no dist/ não é erro", () => {
    expect(missingPosts([], [])).toEqual([]);
    expect(missingPosts(["a"], ["a"])).toEqual([]);
  });
});
