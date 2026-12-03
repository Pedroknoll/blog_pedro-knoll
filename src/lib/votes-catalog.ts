import { formatPubDate } from "./format-date";
import type { Kind } from "./kind";
import { selectPublished } from "./published";

// Um item do catálogo inline do ranking (`TopVoted`), lido no cliente.
export type CatalogEntry = {
  slug: string;
  title: string;
  description: string;
  date: string;
  kind: Kind;
  minutes: number;
  tags: string[];
};

export function catalogFromPosts(posts: readonly { id: string }[]): {
  slugs: string[];
} {
  return { slugs: [...new Set(posts.map((post) => post.id))].sort() };
}

type CatalogSource = {
  id: string;
  minutes: number;
  data: {
    title: string;
    description: string;
    pubDate: Date;
    kind: Kind;
    tags: readonly string[];
    draft: boolean;
  };
};

export function listCatalog(
  posts: readonly CatalogSource[],
  showDrafts: boolean,
): string {
  const entries = selectPublished(posts, showDrafts).map(
    (post): CatalogEntry => ({
      slug: post.id,
      title: post.data.title,
      description: post.data.description,
      date: formatPubDate(post.data.pubDate).datetime,
      kind: post.data.kind,
      minutes: post.minutes,
      tags: [...post.data.tags],
    }),
  );
  return JSON.stringify(entries).replaceAll("<", "\\u003c");
}
