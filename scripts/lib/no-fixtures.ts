// O `dist/` de produção não pode ter fixture (T-39): nem a pasta
// `blog/fixture-*` (ou `en/blog/fixture-*`, T-189), nem um link para
// `/blog/fixture-`. Usada pelo `scripts/check-no-fixtures.mjs`.

const FIXTURE_HREF = "/blog/fixture-";
const FIXTURE_DIRECTORY = /^(?:en\/)?blog\/fixture-[^/]+$/;

function isFixtureDirectory(directory: string): boolean {
  return FIXTURE_DIRECTORY.test(directory);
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
