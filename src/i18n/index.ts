// O dicionário da interface (SPEC §3, Elementos comuns; ADR-08: sem
// biblioteca). No `.astro`: `useTranslations(toLocale(Astro.currentLocale))`.
// No navegador, só a parte comum: `commonStrings(documentLocale())`, de
// `./common`, sem importar este arquivo.
import { commonPtBr } from "./common.pt-br";
import type { CommonStrings } from "./common";
import type { Locale } from "./locales";
import { uiPtBr } from "./ui.pt-br";

export type UiStrings = typeof uiPtBr;

export type Dictionary = CommonStrings & UiStrings;

// Só o pt-BR por enquanto: o inglês chega com a T-189, que torna o record
// total e tira o fallback.
const ptBr: Dictionary = { ...commonPtBr, ...uiPtBr };

const dictionaries: Partial<Record<Locale, Dictionary>> = { "pt-br": ptBr };

export function useTranslations(locale: Locale): Dictionary {
  return dictionaries[locale] ?? ptBr;
}

export { DEFAULT_LOCALE, LOCALE_META, toLocale, type Locale } from "./locales";
