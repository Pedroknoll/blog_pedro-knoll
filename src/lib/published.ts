export function shouldShowDrafts(value: string | undefined): boolean {
  return value === "true";
}

export function shouldShowFixtures(value: string | undefined): boolean {
  return value === "true";
}

const INDEX_GLOB = "**/index.{md,mdx}";

export function postsGlobPattern(
  showFixtures: boolean,
): string | [string, string] {
  if (showFixtures) return INDEX_GLOB;
  return [INDEX_GLOB, "!fixture-*/**"];
}

const FIXTURE_HREF = "/blog/fixture-";

function isFixtureDirectory(directory: string): boolean {
  const slash = directory.indexOf("/");
  if (slash === -1 || directory.includes("/", slash + 1)) return false;
  return (
    directory.slice(0, slash) === "blog" &&
    directory.slice(slash + 1).startsWith("fixture-")
  );
}

export function distLeaksFixtures(
  directories: readonly string[],
  texts: readonly string[],
): boolean {
  return (
    directories.some(isFixtureDirectory) ||
    texts.some((text) => text.includes(FIXTURE_HREF))
  );
}

// A ordem padrão dos posts: a data mais recente primeiro e, na mesma data, o
// slug em ordem crescente. A data é um número (`getTime()`) ou uma data ISO
// (`AAAA-MM-DD`), que se compara como texto. Usada pela lista publicada, pelo
// desempate do ranking e pela ordem `votados` das listas inteiras.
export type NewestKey = { date: string | number; slug: string };

export function byNewest(left: NewestKey, right: NewestKey): number {
  if (left.date !== right.date) return left.date < right.date ? 1 : -1;
  if (left.slug < right.slug) return -1;
  if (left.slug > right.slug) return 1;
  return 0;
}

function newestKey(entry: { id: string; data: { pubDate: Date } }): NewestKey {
  return { date: entry.data.pubDate.getTime(), slug: entry.id };
}

export function selectPublished<
  T extends { id: string; data: { draft: boolean; pubDate: Date } },
>(entries: readonly T[], showDrafts: boolean): T[] {
  const visible = showDrafts
    ? [...entries]
    : entries.filter((entry) => !entry.data.draft);

  return visible.sort((a, b) => byNewest(newestKey(a), newestKey(b)));
}
