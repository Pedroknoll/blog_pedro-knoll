import { commonStrings } from "../i18n/common";
import type { Locale } from "../i18n/locales";
import { formatPubDate } from "./format-date";
import { formatMinutes } from "./format-minutes";
import { isNew } from "./novo";
import { byNewest } from "./published";
import { postPath } from "./routes";
import type { CatalogEntry } from "./votes-catalog";
import { voteDisplay, type VoteDisplay } from "./votes-format";

export function rankPosts(
  catalog: readonly CatalogEntry[],
  votes: Readonly<Record<string, number>>,
  limit?: number,
): CatalogEntry[] {
  const ranked = catalog.filter((post) => (votes[post.slug] ?? 0) >= 1);
  ranked.sort((a, b) => {
    const byVotes = (votes[b.slug] ?? 0) - (votes[a.slug] ?? 0);
    return byVotes !== 0 ? byVotes : byNewest(a, b);
  });
  return limit === undefined ? ranked : ranked.slice(0, limit);
}

// A posição de cada item de uma lista já ordenada por votos, em ranking de
// competição: o empate divide a posição, e a seguinte pula (1, 2, 2, 4;
// SPEC RF-25).
export function rankPositions(counts: readonly number[]): number[] {
  const positions: number[] = [];
  for (const [index, count] of counts.entries()) {
    const previous = positions[index - 1];
    positions.push(
      previous !== undefined && counts[index - 1] === count
        ? previous
        : index + 1,
    );
  }
  return positions;
}

export type RankItemText = {
  slug: string;
  position: string;
  href: string;
  title: string;
  description: string;
  tags: string;
  datetime: string;
  date: string;
  novo: string;
  minutes: string;
  readingTitle: string;
  votes: VoteDisplay;
};

// Os textos de um item do ranking, montado no cliente a partir do `Card` do
// `<template>`; o `Card` do build mostra os mesmos (SPEC RF-01 e RF-02, T-131).
export function rankItemText(
  post: CatalogEntry,
  count: number,
  index: number,
  now: Date,
  locale: Locale,
): RankItemText {
  const text = commonStrings(locale);
  const formatted = formatPubDate(
    new Date(`${post.date}T00:00:00.000Z`),
    locale,
  );
  const minutes = formatMinutes(post.minutes, locale);
  return {
    slug: post.slug,
    position: String(index + 1).padStart(2, "0"),
    href: postPath(post.slug, locale),
    title: post.title,
    description: post.description,
    tags: post.tags.join(" "),
    datetime: formatted.datetime,
    date: formatted.text,
    novo: isNew(post.date, now) ? text.novo : "",
    minutes,
    readingTitle: text.reading(post.minutes),
    votes: voteDisplay(count, locale),
  };
}
