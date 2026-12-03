type Tagged = { id: string; data: { tags: string[] } };

function byName(left: string, right: string) {
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}

// As tags de várias listas, sem repetir e em ordem: a do filtro das listas
// no build (`collectTags`) e a do ranking, montado no cliente (`TopVoted`).
export function sortedTags(lists: Iterable<readonly string[]>): string[] {
  const tags = new Set<string>();
  for (const list of lists) {
    for (const tag of list) tags.add(tag);
  }
  return [...tags].sort(byName);
}

export function collectTags<T extends Tagged>(posts: readonly T[]): string[] {
  return sortedTags(posts.map((post) => post.data.tags));
}

export function postsWithTag<T extends Tagged>(
  posts: readonly T[],
  tag: string,
): T[] {
  return posts.filter((post) => post.data.tags.includes(tag));
}

export function tagPath(tag: string): string {
  return `/tags/${tag}/`;
}
