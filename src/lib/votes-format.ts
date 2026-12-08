import { commonStrings } from "../i18n/common";
import type { Locale } from "../i18n/locales";

// O texto dos votos de um item, sem DOM: o número, a palavra no plural certo
// e se o contador fica escondido (nas listas, só com 1 ou mais, RF-02).

export type VoteDisplay = { value: string; word: string; hidden: boolean };

export function voteWord(count: number, locale: Locale): string {
  return commonStrings(locale).voteWord(count);
}

export function voteDisplay(count: number, locale: Locale): VoteDisplay {
  return {
    value: String(count),
    word: voteWord(count, locale),
    hidden: count < 1,
  };
}
