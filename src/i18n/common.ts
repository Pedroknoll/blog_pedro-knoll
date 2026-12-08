import { commonPtBr } from "./common.pt-br";
import type { Locale } from "./locales";

export type CommonStrings = typeof commonPtBr;

// Só o pt-BR por enquanto: o inglês chega com a T-189, que torna o record
// total e tira o fallback.
const common: Partial<Record<Locale, CommonStrings>> = {
  "pt-br": commonPtBr,
};

export function commonStrings(locale: Locale): CommonStrings {
  return common[locale] ?? commonPtBr;
}
