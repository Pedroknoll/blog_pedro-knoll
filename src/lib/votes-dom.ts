import { commonStrings } from "../i18n/common";
import type { Locale } from "../i18n/locales";
import { isNew } from "./novo";
import { rankPositions } from "./ranking";
import { loadVotes, type VoteMap } from "./votes-client";
import { voteDisplay, type VoteDisplay } from "./votes-format";

// Os atributos que o Card, o PostVote, o TopVoted e o ListOrder dividem no
// cliente. A marcação escreve os mesmos nomes; os scripts usam estes.
export const ITEM_ATTR = "data-slug";
export const ITEM = `article[${ITEM_ATTR}]`;
export const VOTES = "[data-votes]";
export const VOTES_OPTIONAL = "[data-votes-optional]";
export const VOTE_VALUE = "[data-vote-value]";
export const VOTE_WORD = "[data-vote-word]";
export const NOVO = "[data-novo]";
export const POST_VOTE = "[data-post-vote]";
export const RANK_POSITION = "[data-rank-position]";

// O slug do item (o `<article>` do Card) que contém ou é o nó.
export function itemSlug(node: Element): string {
  const item = node.matches(ITEM) ? node : node.querySelector(ITEM);
  return item?.getAttribute(ITEM_ATTR) ?? "";
}

export function writeItemVotes(item: ParentNode, display: VoteDisplay): void {
  const box = item.querySelector<HTMLElement>(VOTES);
  if (!box) return;
  const value = box.querySelector(VOTE_VALUE);
  if (value) value.textContent = display.value;
  const word = box.querySelector(VOTE_WORD);
  if (word) word.textContent = display.word;
  if (box.matches(VOTES_OPTIONAL)) box.hidden = display.hidden;
}

// A posição dos itens do ranking que estão à vista, pela contagem que o
// `TopVoted` grava no `<li>` (`data-votes`): o empate divide a posição. Com
// `pad`, em dois dígitos (a faixa da home: `01, 02, 02, 04`). O filtro de tag
// de /mais-votados/ chama de novo com as linhas que ficaram (SPEC RF-01,
// RF-02, RF-25).
export function writeRankPositions(
  rows: readonly HTMLElement[],
  pad = false,
): void {
  const positions = rankPositions(rows.map((row) => Number(row.dataset.votes)));
  for (const [index, row] of rows.entries()) {
    const label = row.querySelector(RANK_POSITION);
    const text = String(positions[index]);
    if (label) label.textContent = pad ? text.padStart(2, "0") : text;
  }
}

function markNew(root: ParentNode, now: Date, locale: Locale): void {
  const novo = commonStrings(locale).novo;
  for (const label of root.querySelectorAll<HTMLElement>(`${ITEM} ${NOVO}`)) {
    const datetime = label.closest(ITEM)?.querySelector("time")?.dateTime ?? "";
    if (isNew(datetime, now)) label.textContent = novo;
  }
}

function fillVotes(root: ParentNode, votes: VoteMap, locale: Locale): void {
  for (const item of root.querySelectorAll<HTMLElement>(ITEM)) {
    const slug = item.getAttribute(ITEM_ATTR) ?? "";
    if (!Object.hasOwn(votes, slug)) continue;
    writeItemVotes(item, voteDisplay(votes[slug] ?? 0, locale));
  }
}

// Os itens das listas: o NOVO na hora e os votos quando o GET responde.
export function fillItems(root: ParentNode, now: Date, locale: Locale): void {
  markNew(root, now, locale);
  void loadVotes().then((votes) => {
    if (votes) fillVotes(root, votes, locale);
  });
}
