// A trava do `lighthouserc.cjs` (T-198): o Lighthouse reprova quando um post
// publicado do disco falta no `dist/blog/`, sinal de build quebrado. Zero posts
// publicados no disco não é erro: mede só as homes (RNF-01).
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const SOURCES = ["index.md", "index.mdx"];
const DRAFT = /^draft:\s*true\s*$/m;

function frontmatterOf(folder: string): string | undefined {
  for (const name of SOURCES) {
    const file = path.join(folder, name);
    if (!existsSync(file)) continue;
    const text = readFileSync(file, "utf8");
    return /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? "";
  }
  return undefined;
}

// Os slugs dos posts publicados em `postsDir`: pasta com `index.md(x)`, fora
// as `fixture-*` e sem `draft: true`, em ordem alfabética.
export function publishedPostSlugs(postsDir: string): string[] {
  const slugs: string[] = [];
  for (const entry of readdirSync(postsDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith("fixture-")) continue;
    const frontmatter = frontmatterOf(path.join(postsDir, entry.name));
    if (frontmatter === undefined || DRAFT.test(frontmatter)) continue;
    slugs.push(entry.name);
  }
  return slugs.sort();
}

// Os posts publicados que o `dist/` não tem.
export function missingPosts(
  published: readonly string[],
  built: readonly string[],
): string[] {
  const inDist = new Set(built);
  return published.filter((slug) => !inDist.has(slug));
}
