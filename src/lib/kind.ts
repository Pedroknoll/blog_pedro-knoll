export const KINDS = ["article", "prototype"] as const;

export type Kind = (typeof KINDS)[number];

export type Noun = { one: string; many: string };

// Os nomes de cada tipo (rótulo, plural, intro e substantivo) estão no
// dicionário, em `kinds` (`src/i18n/`); aqui, o segmento da rota.
export const KIND_SLUGS: Record<Kind, string> = {
  article: "artigos",
  prototype: "prototipos",
};

export function kindPath(kind: Kind): string {
  return `/${KIND_SLUGS[kind]}/`;
}

type WithKind = { data: { kind: Kind } };

export function kindCounts<T extends WithKind>(
  posts: readonly T[],
): { kind: Kind; count: number }[] {
  const counts = new Map<Kind, number>();
  for (const post of posts) {
    counts.set(post.data.kind, (counts.get(post.data.kind) ?? 0) + 1);
  }
  return KINDS.flatMap((kind) => {
    const count = counts.get(kind) ?? 0;
    return count > 0 ? [{ kind, count }] : [];
  });
}

export function postsWithKind<T extends WithKind>(
  posts: readonly T[],
  kind: Kind,
): T[] {
  return posts.filter((post) => post.data.kind === kind);
}
