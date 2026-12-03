import { isNew } from "./novo";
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

function markNew(root: ParentNode, now: Date): void {
  for (const label of root.querySelectorAll<HTMLElement>(`${ITEM} ${NOVO}`)) {
    const datetime = label.closest(ITEM)?.querySelector("time")?.dateTime ?? "";
    if (isNew(datetime, now)) label.textContent = "NOVO";
  }
}

function fillVotes(root: ParentNode, votes: VoteMap): void {
  for (const item of root.querySelectorAll<HTMLElement>(ITEM)) {
    const slug = item.getAttribute(ITEM_ATTR) ?? "";
    if (!Object.hasOwn(votes, slug)) continue;
    writeItemVotes(item, voteDisplay(votes[slug] ?? 0));
  }
}

// Os itens das listas: o NOVO na hora e os votos quando o GET responde.
export function fillItems(root: ParentNode, now: Date): void {
  markNew(root, now);
  void loadVotes().then((votes) => {
    if (votes) fillVotes(root, votes);
  });
}
