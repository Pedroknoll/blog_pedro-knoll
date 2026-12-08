import { commonStrings } from "../i18n/common";
import type { Locale } from "../i18n/locales";

// A data ISO (`2026-10-21`), no calendário UTC.
export function isoDay(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatPubDate(
  date: Date,
  locale: Locale,
): { text: string; datetime: string } {
  const year = date.getUTCFullYear();
  const day = String(date.getUTCDate()).padStart(2, "0");
  const monthName = commonStrings(locale).months[date.getUTCMonth()];

  return {
    text: `${day}.${monthName}.${year}`,
    datetime: isoDay(date),
  };
}
