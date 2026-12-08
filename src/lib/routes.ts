// As rotas por idioma (P5, ADR-08): o pt-BR na raiz e o inglês sob `/en/`.
// O Astro não traduz segmentos de rota, então o mapa é nosso. Só importa o
// tipo `Locale`, porque scripts de cliente (`ranking.ts`) usam este arquivo.
import type { Locale } from "../i18n/locales";
import type { Kind } from "./kind";

export type PageKey = "blog" | "topVoted" | "startHere" | "confirmed";

type Segments = Record<Kind | PageKey, string>;

const SEGMENTS: Record<Locale, Segments> = {
  "pt-br": {
    article: "artigos",
    prototype: "prototipos",
    blog: "blog",
    topVoted: "mais-votados",
    startHere: "comece-aqui",
    confirmed: "inscricao-confirmada",
  },
  en: {
    article: "articles",
    prototype: "prototypes",
    blog: "blog",
    topVoted: "most-voted",
    startHere: "start-here",
    // O destino do formulário do Kit em inglês (RF-24, T-192).
    confirmed: "subscription-confirmed",
  },
};

function prefix(locale: Locale): string {
  return locale === "pt-br" ? "" : `/${locale}`;
}

export function otherLocale(locale: Locale): Locale {
  return locale === "pt-br" ? "en" : "pt-br";
}

export function homePath(locale: Locale): string {
  return `${prefix(locale)}/`;
}

// O segmento de `[tipo]` (`artigos`, `articles`…), para o `getStaticPaths`.
export function kindSlug(kind: Kind, locale: Locale): string {
  return SEGMENTS[locale][kind];
}

export function kindPath(kind: Kind, locale: Locale): string {
  return `${prefix(locale)}/${kindSlug(kind, locale)}/`;
}

export function pagePath(page: PageKey, locale: Locale): string {
  return `${prefix(locale)}/${SEGMENTS[locale][page]}/`;
}

export function postPath(slug: string, locale: Locale): string {
  return `${prefix(locale)}/blog/${slug}/`;
}

export function tagPath(tag: string, locale: Locale): string {
  return `${prefix(locale)}/tags/${tag}/`;
}

// O feed de cada idioma (RF-10).
export function rssPath(locale: Locale): string {
  return `${prefix(locale)}/rss.xml`;
}

// As páginas fixas cujo segmento muda com o idioma, em pares `[pt-BR, en]`:
// a opção `i18n` do sitemap só junta caminhos iguais depois do prefixo.
export function translatedSegmentPairs(): [string, string][] {
  const keys = Object.keys(SEGMENTS["pt-br"]) as (keyof Segments)[];
  return keys
    .filter((key) => SEGMENTS["pt-br"][key] !== SEGMENTS.en[key])
    .map((key) => [
      `${prefix("pt-br")}/${SEGMENTS["pt-br"][key]}/`,
      `${prefix("en")}/${SEGMENTS.en[key]}/`,
    ]);
}

// O destino do seletor de idioma (SPEC §3): a mesma página no outro idioma
// quando ela existe; sem par, a home do outro idioma, como na 404.
export function switchTarget(
  locale: Locale,
  alternate: string | undefined,
): string {
  return alternate ?? homePath(otherLocale(locale));
}
