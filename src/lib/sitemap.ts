// As opções do @astrojs/sitemap (RF-10): as páginas dos dois idiomas, e cada
// URL com par com os alternativos em `xhtml:link`. A opção `i18n` junta os
// caminhos iguais depois do prefixo (`/blog/<slug>/` e `/en/blog/<slug>/`); as
// páginas fixas de segmento traduzido (`/artigos/` e `/en/articles/`) ganham o
// par no `serialize`, só quando as duas estão no build.
import { DEFAULT_LOCALE, LOCALE_META, LOCALES } from "../i18n/locales";
import { pagePath, translatedSegmentPairs } from "./routes";

export type SitemapLink = { url: string; lang: string };
export type SitemapEntry = { url: string; links?: SitemapLink[] };

// Fora do sitemap: a inscrição confirmada de cada idioma é noindex (RF-24), e
// a 404 em inglês sai em `/en/404/` antes de virar `en/404.html`.
const EXCLUDED = [
  ...LOCALES.map((locale) => pagePath("confirmed", locale)),
  "/en/404/",
];

export function segmentPairLinks(
  url: string,
  urls: ReadonlySet<string>,
): SitemapLink[] | undefined {
  const { origin, pathname } = new URL(url);
  const pair = translatedSegmentPairs().find((paths) =>
    paths.includes(pathname),
  );
  if (pair === undefined) return undefined;
  const absolute = pair.map((path) => `${origin}${path}`);
  if (!absolute.every((candidate) => urls.has(candidate))) return undefined;
  const [pt, en] = absolute as [string, string];
  return [
    { url: pt, lang: LOCALE_META["pt-br"].htmlLang },
    { url: en, lang: LOCALE_META.en.htmlLang },
  ];
}

// O plugin passa todas as URLs pela seleção antes do primeiro `serialize`: o
// conjunto que a seleção guarda é o das páginas do build. O `serialize` não
// lança erro, porque o plugin o engole e não grava o sitemap.
export function sitemapOptions() {
  const urls = new Set<string>();
  return {
    i18n: {
      defaultLocale: DEFAULT_LOCALE,
      locales: Object.fromEntries(
        LOCALES.map((locale) => [locale, LOCALE_META[locale].htmlLang]),
      ),
    },
    filter(page: string): boolean {
      if (EXCLUDED.includes(new URL(page).pathname)) return false;
      urls.add(page);
      return true;
    },
    serialize<T extends SitemapEntry>(item: T): T {
      const links = segmentPairLinks(item.url, urls);
      return links === undefined ? item : { ...item, links };
    },
  };
}
