// O que o job `lighthouse` mede, pelos arquivos que o diff toca (T-86).
// Só pastas de post publicado (modo posts): a home e esses posts. Qualquer
// outra coisa, inclusive diff vazio e fixture (modo sample): a home, a
// amostra por traço (T-137) e, no job `lighthouse-fixtures`, as fixtures.
// Na dúvida, sample, o modo que cobre o código compartilhado.

export type LighthouseScope = {
  mode: "sample" | "posts";
  posts: string[];
};

const postsDir = "src/content/posts/";
const sample: LighthouseScope = { mode: "sample", posts: [] };

function postSlug(file: string) {
  if (!file.startsWith(postsDir)) return undefined;
  const [slug, ...rest] = file.slice(postsDir.length).split("/");
  if (!slug || rest.length === 0 || slug.startsWith("fixture-")) {
    return undefined;
  }
  return slug;
}

export function lighthouseScope(changedFiles: string[]): LighthouseScope {
  const files = changedFiles.map((file) => file.trim()).filter(Boolean);
  if (files.length === 0) return sample;

  const slugs = new Set<string>();
  for (const file of files) {
    const slug = postSlug(file);
    if (slug === undefined) return sample;
    slugs.add(slug);
  }
  return { mode: "posts", posts: [...slugs].sort() };
}
