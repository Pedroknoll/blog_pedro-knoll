// O dicionário da interface (SPEC §3, Elementos comuns; ADR-08: sem
// biblioteca). No `.astro`: `useTranslations(toLocale(Astro.currentLocale))`.
// No navegador, só a parte comum: `commonStrings(documentLocale())`, de
// `./common`, sem importar este arquivo.
import { commonEn } from "./common.en";
import { commonPtBr } from "./common.pt-br";
import type { CommonStrings } from "./common";
import type { Locale } from "./locales";
import { uiEn } from "./ui.en";
import { uiPtBr } from "./ui.pt-br";

export type UiStrings = typeof uiPtBr;

export type Dictionary = CommonStrings & UiStrings;

const dictionaries: Record<Locale, Dictionary> = {
  "pt-br": { ...commonPtBr, ...uiPtBr },
  en: { ...commonEn, ...uiEn },
};

export function useTranslations(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export { DEFAULT_LOCALE, LOCALE_META, toLocale, type Locale } from "./locales";
