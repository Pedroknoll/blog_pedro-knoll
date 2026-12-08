import { commonEn } from "./common.en";
import { commonPtBr } from "./common.pt-br";
import type { Locale } from "./locales";

export type CommonStrings = typeof commonPtBr;

const common: Record<Locale, CommonStrings> = {
  "pt-br": commonPtBr,
  en: commonEn,
};

export function commonStrings(locale: Locale): CommonStrings {
  return common[locale];
}
