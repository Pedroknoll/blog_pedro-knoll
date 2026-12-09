export const KINDS = ["article", "prototype"] as const;

export type Kind = (typeof KINDS)[number];

export type Noun = { one: string; many: string };

// Os nomes de cada tipo estão no dicionário, em `kinds` (`src/i18n/`), e o
// segmento da rota em cada idioma, em `routes.ts`.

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

// A lista de cada tipo, na ordem de KINDS, mesmo sem post do tipo: as
// páginas `/artigos/` e `/prototipos/` existem sempre (RF-02, T-198).
export function kindListings<T extends WithKind>(
  posts: readonly T[],
): { kind: Kind; posts: T[] }[] {
  return KINDS.map((kind) => ({ kind, posts: postsWithKind(posts, kind) }));
}

export function postsWithKind<T extends WithKind>(
  posts: readonly T[],
  kind: Kind,
): T[] {
  return posts.filter((post) => post.data.kind === kind);
}
