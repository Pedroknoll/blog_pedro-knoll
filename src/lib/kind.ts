export const KINDS = ["article", "prototype"] as const;

export type Kind = (typeof KINDS)[number];

// Os nomes de cada tipo: o rótulo do post (singular), o do menu e da página
// da lista (plural) e o substantivo das contagens.
export const KIND_LABELS: Record<Kind, string> = {
  article: "Artigo",
  prototype: "Protótipo",
};

export const KIND_PLURALS: Record<Kind, string> = {
  article: "Artigos",
  prototype: "Protótipos",
};

// A linha que apresenta a página da lista, abaixo do h1 (RF-02).
export const KIND_INTROS: Record<Kind, string> = {
  article: "Ideias explicadas do problema ao resultado.",
  prototype: "Coisas construídas e funcionando, e onde quebram.",
};

export type Noun = { one: string; many: string };

export const KIND_NOUNS: Record<Kind, Noun> = {
  article: { one: "artigo", many: "artigos" },
  prototype: { one: "protótipo", many: "protótipos" },
};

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
