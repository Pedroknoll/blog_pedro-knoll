import { useTranslations } from "../i18n";
import type { Locale } from "../i18n/locales";
import { kindCounts, type Kind } from "./kind";
import { kindPath, pagePath } from "./routes";

type WithKind = { data: { kind: Kind } };

export function headerLinks<T extends WithKind>(
  posts: readonly T[],
  locale: Locale,
): { href: string; label: string }[] {
  const t = useTranslations(locale);
  return [
    { href: pagePath("startHere", locale), label: t.nav.startHere },
    ...kindCounts(posts).map(({ kind }) => ({
      href: kindPath(kind, locale),
      label: t.kinds[kind].plural,
    })),
  ];
}

function withTrailingSlash(path: string): string {
  return path.endsWith("/") ? path : `${path}/`;
}

export function isCurrentPath(pathname: string, href: string): boolean {
  return withTrailingSlash(pathname) === withTrailingSlash(href);
}
