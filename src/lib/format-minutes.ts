import { commonStrings } from "../i18n/common";
import type { Locale } from "../i18n/locales";

export function formatMinutes(minutes: number, locale: Locale): string {
  return commonStrings(locale).minutes(minutes);
}
