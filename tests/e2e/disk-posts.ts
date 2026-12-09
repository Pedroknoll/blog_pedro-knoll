import fs from "node:fs";
import path from "node:path";

import type { Lang } from "./literals";

export type DiskPost = {
  slug: string;
  kind: "article" | "prototype";
  date: string;
  description: string;
  tags: string[];
  draft: boolean;
  // Tem `index.en.md(x)` na pasta (§6).
  translated: boolean;
};

// A description numa linha, entre aspas duplas, como nos posts do disco.
function readDescription(frontmatter: string, slug: string): string {
  const value = /^description:\s*"(.*)"\s*$/m.exec(frontmatter)?.[1];
  if (value === undefined) throw new Error(`${slug}: description ausente`);
  return value.replace(/\\"/g, '"');
}

function readTags(frontmatter: string, slug: string): string[] {
  const line = /^tags:\s*\[([^\]]*)\]\s*$/m.exec(frontmatter)?.[1];
  if (line === undefined) throw new Error(`${slug}: tags ausente`);
  if (line.trim() === "") return [];
  return line
    .split(",")
    .map((tag) => tag.trim().replace(/['"]/g, ""))
    .filter(Boolean);
}

function frontmatterOf(folder: string, names: string[]): string | undefined {
  const file = names
    .map((name) => path.join(folder, name))
    .find((candidate) => fs.existsSync(candidate));
  if (!file) return undefined;
  const frontmatter = /^---\n([\s\S]*?\n)---/.exec(
    fs.readFileSync(file, "utf8"),
  )?.[1];
  if (!frontmatter) throw new Error(`${file}: sem frontmatter`);
  return frontmatter;
}

// Os posts lidos do disco, do mais novo ao mais antigo. Sem `includeDrafts`,
// só os publicados. Com `lang: "en"`, só os traduzidos, com a description do
// `index.en.md(x)` (T-193).
export function diskPosts({
  includeDrafts = false,
  lang = "pt-BR",
}: { includeDrafts?: boolean; lang?: Lang } = {}): DiskPost[] {
  const posts = readPosts(includeDrafts);
  if (lang === "pt-BR") return posts;
  const root = path.resolve("src/content/posts");
  return posts
    .filter((post) => post.translated)
    .map((post) => {
      const english = frontmatterOf(path.join(root, post.slug), [
        "index.en.md",
        "index.en.mdx",
      ]);
      return english
        ? { ...post, description: readDescription(english, post.slug) }
        : post;
    });
}

function readPosts(includeDrafts: boolean): DiskPost[] {
  const root = path.resolve("src/content/posts");
  const posts: DiskPost[] = [];
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const frontmatter = frontmatterOf(path.join(root, entry.name), [
      "index.md",
      "index.mdx",
    ]);
    if (!frontmatter) continue;
    const draft = /^draft:\s*true\s*$/m.test(frontmatter);
    if (draft && !includeDrafts) continue;
    const kind = /^kind:\s*(article|prototype)\s*$/m.exec(frontmatter)?.[1];
    const date = /^pubDate:\s*(\d{4}-\d{2}-\d{2})\s*$/m.exec(frontmatter)?.[1];
    if (kind !== "article" && kind !== "prototype") {
      throw new Error(`${entry.name}: kind ausente`);
    }
    if (!date) throw new Error(`${entry.name}: pubDate ausente`);
    posts.push({
      slug: entry.name,
      kind,
      date,
      description: readDescription(frontmatter, entry.name),
      tags: readTags(frontmatter, entry.name),
      draft,
      translated: ["index.en.md", "index.en.mdx"].some((name) =>
        fs.existsSync(path.join(root, entry.name, name)),
      ),
    });
  }
  return posts.sort((left, right) => {
    if (left.date !== right.date) return left.date < right.date ? 1 : -1;
    if (left.slug < right.slug) return -1;
    if (left.slug > right.slug) return 1;
    return 0;
  });
}

export function tagsOf(posts: readonly DiskPost[]): string[] {
  const tags = new Set<string>();
  for (const post of posts) {
    for (const tag of post.tags) tags.add(tag);
  }
  return [...tags].sort((left, right) =>
    left < right ? -1 : left > right ? 1 : 0,
  );
}
