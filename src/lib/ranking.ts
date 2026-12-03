import { formatPubDate } from "./format-date";
import { formatMinutes } from "./format-minutes";
import { isNew } from "./novo";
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
    if (byVotes !== 0) return byVotes;
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    if (a.slug < b.slug) return -1;
    if (a.slug > b.slug) return 1;
    return 0;
  });
  return limit === undefined ? ranked : ranked.slice(0, limit);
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
// `<template>`; o `Card` do build mostra os mesmos (BRAND §9.2, T-131, Q24).
export function rankItemText(
  post: CatalogEntry,
  count: number,
  index: number,
  now: Date,
): RankItemText {
  const formatted = formatPubDate(new Date(`${post.date}T00:00:00.000Z`));
  const minutes = formatMinutes(post.minutes);
  return {
    slug: post.slug,
    position: String(index + 1).padStart(2, "0"),
    href: `/blog/${post.slug}/`,
    title: post.title,
    description: post.description,
    tags: post.tags.join(" "),
    datetime: formatted.datetime,
    date: formatted.text,
    novo: isNew(post.date, now) ? "NOVO" : "",
    minutes,
    readingTitle: `${minutes} de leitura`,
    votes: voteDisplay(count),
  };
}
