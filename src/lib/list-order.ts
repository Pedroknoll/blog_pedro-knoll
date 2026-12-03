// Ordenação das listas inteiras (T-133, RF-02, BRAND §9.2). O padrão é a
// ordem do HTML (mais recentes) e não vai para a URL; as outras ficam em
// `?ordem=`.
import { byNewest } from "./published";
import { paramFrom } from "./search-param";

export type Order = "antigos" | "votados";

export const ORDERS: readonly { value: Order | ""; label: string }[] = [
  { value: "", label: "Mais recentes" },
  { value: "antigos", label: "Mais antigos" },
  { value: "votados", label: "Mais votados" },
];

export const ORDER_PARAM = "ordem";

export type OrderRow = {
  index: number;
  slug: string;
  date: string;
};

export function orderFromSearch(
  search: string,
  available: readonly string[],
): Order | null {
  return paramFrom(search, ORDER_PARAM, available) as Order | null;
}

function bySlug(left: OrderRow, right: OrderRow): number {
  return left.slug < right.slug ? -1 : left.slug > right.slug ? 1 : 0;
}

export function sortRows<T extends OrderRow>(
  rows: readonly T[],
  order: Order | null,
  votes: Readonly<Record<string, number>> = {},
): T[] {
  const sorted = [...rows];
  if (order === null) return sorted.sort((a, b) => a.index - b.index);
  if (order === "antigos") {
    return sorted.sort((a, b) =>
      a.date !== b.date ? (a.date < b.date ? -1 : 1) : bySlug(a, b),
    );
  }
  return sorted.sort((a, b) => {
    const diff = (votes[b.slug] ?? 0) - (votes[a.slug] ?? 0);
    return diff !== 0 ? diff : byNewest(a, b);
  });
}
