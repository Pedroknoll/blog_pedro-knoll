// O texto comum em inglês (BRAND §10, Microtextos): a mesma função e o mesmo
// lugar do `common.pt-br.ts`. Fica fora do Tailwind (`global.css`).
import type { CommonStrings } from "./common";

const minutes = (n: number): string => `${n} ${n === 1 ? "minute" : "minutes"}`;

export const commonEn: CommonStrings = {
  months: [
    "jan",
    "feb",
    "mar",
    "apr",
    "may",
    "jun",
    "jul",
    "aug",
    "sep",
    "oct",
    "nov",
    "dec",
  ],
  minutes,
  reading: (n: number): string => `${n}-minute read`,
  // Na tela, `11 minutes`; o leitor de tela ouve `11 minutes of reading`.
  readingSuffix: " of reading",
  novo: "NEW",
  voteWord: (n: number): string => (n === 1 ? "vote" : "votes"),
  vote: { idle: "Vote", done: "Voted" },
  noVotes: "No votes yet.",
  count: (shown: number, total: number, word: string): string =>
    shown === total ? `${total} ${word}` : `${shown} of ${total} ${word}`,
  allLink: (total: number, noun: { one: string; many: string }): string =>
    total === 1 ? `The only ${noun.one}` : `All ${total} ${noun.many}`,
  search: (shortcut: string): string => `Search ${shortcut}`,
  copyCode: {
    idle: { text: "Copy", label: "Copy code" },
    done: { text: "Copied", label: "Code copied" },
  },
  copyLink: {
    idle: { text: "Copy link", label: "Copy link" },
    done: { text: "Copied", label: "Link copied" },
  },
  commentsFrame: "Comments",
  stepper: {
    previous: "Previous",
    next: "Next",
    step: (n: number, total: number, label: string): string =>
      `Step ${n} of ${total}: ${label}`,
    columns: ["Step", "Description"],
    cell: (n: number, total: number): string => `Cell ${n} of ${total}`,
  },
  heatmap: {
    query: "Query",
    queryText: (token: string, peak: string, weight: string): string =>
      `Query: ${token} · highest weight: ${peak} (${weight})`,
    decimal: ".",
  },
};
