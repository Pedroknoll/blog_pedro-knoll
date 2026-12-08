// Os idiomas do site (P5, ADR-08): o pt-BR na raiz e o inglês sob `/en/`.
// O id é o do `i18n` do Astro (`Astro.currentLocale`); o resto é como cada
// formato escreve o idioma.

export const LOCALES = ["pt-br", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "pt-br";

export type LocaleMeta = {
  // `<html lang>`, `inLanguage` do JSON-LD e `toLocale*`.
  htmlLang: string;
  og: string;
  rss: string;
  // O idioma do widget do giscus (`giscus.app/<idioma>/widget`, RF-19).
  giscus: string;
};

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  "pt-br": { htmlLang: "pt-BR", og: "pt_BR", rss: "pt-br", giscus: "pt" },
  en: { htmlLang: "en", og: "en_US", rss: "en", giscus: "en" },
};

function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

// O idioma da página, pelo `Astro.currentLocale`. Sem o `i18n` no
// astro.config.mjs, ele é `undefined`, e a página é pt-BR.
export function toLocale(current: string | undefined): Locale {
  return current !== undefined && isLocale(current) ? current : DEFAULT_LOCALE;
}

// No navegador, o idioma vem do `<html lang>` (`pt-BR` ou `en`).
export function localeFromHtmlLang(lang: string): Locale {
  return toLocale(lang.toLowerCase());
}

export function documentLocale(): Locale {
  return localeFromHtmlLang(document.documentElement.lang);
}

// O idioma de um arquivo de post: `index.en.md(x)` é a tradução (§6).
export function postFileLocale(filePath: string): Locale {
  return /(?:^|\/)index\.en\.mdx?$/.test(filePath) ? "en" : DEFAULT_LOCALE;
}

// O texto de uma figura de post nos dois idiomas, escolhido pelo idioma da
// página (SPEC §8): no `figs/<Nome>.astro`,
// `byLocale({ "pt-br": {...}, en: {...} }, Astro.currentLocale)`.
export function byLocale<T>(
  texts: Record<Locale, T>,
  current: string | undefined,
): T {
  return texts[toLocale(current)];
}
