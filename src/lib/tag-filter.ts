import { commonStrings } from "../i18n/common";
import type { Locale } from "../i18n/locales";
import type { Noun } from "./kind";
import { paramFrom, withParam } from "./search-param";

export function selectedTag(
  search: string,
  allowed: readonly string[],
): string | null {
  return paramFrom(search, "tag", allowed);
}

export function countLabel(
  shown: number,
  total: number,
  noun: Noun,
  locale: Locale,
): string {
  const word = total === 1 ? noun.one : noun.many;
  return commonStrings(locale).count(shown, total, word);
}

// Grava a tag em `?tag=` e mantém os outros parâmetros, como `?ordem=`
// (T-133).
export function searchWith(tag: string | null, current = ""): string {
  return withParam(current, "tag", tag);
}

export function allLinkName(total: number, noun: Noun, locale: Locale): string {
  return commonStrings(locale).allLink(total, noun);
}
