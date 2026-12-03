// O `dist/` de produção não pode ter fixture (T-39): nem a pasta
// `blog/fixture-*`, nem um link para `/blog/fixture-`. Usada pelo
// `scripts/check-no-fixtures.mjs`.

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
