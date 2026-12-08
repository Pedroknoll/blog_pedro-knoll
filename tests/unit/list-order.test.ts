import { describe, expect, it } from "vitest";

import { useTranslations } from "../../src/i18n";
import {
  listOrders,
  orderFromSearch,
  sortRows,
} from "../../src/lib/list-order";

const rows = [
  { index: 0, slug: "d", date: "2026-11-20" },
  { index: 1, slug: "b", date: "2026-11-10" },
  { index: 2, slug: "a", date: "2026-11-10" },
  { index: 3, slug: "c", date: "2026-11-01" },
];

function slugs(list: readonly { slug: string }[]) {
  return list.map((row) => row.slug);
}

describe("listOrders", () => {
  it("tem o padrão sem valor e as duas ordens da URL", () => {
    expect(
      listOrders(useTranslations("pt-br").list.orders).map((order) => [
        order.value,
        order.label,
      ]),
    ).toEqual([
      ["", "Mais recentes"],
      ["antigos", "Mais antigos"],
      ["votados", "Mais votados"],
    ]);
  });
});

describe("sortRows", () => {
  it("o padrão devolve a ordem original do HTML", () => {
    const shuffled = [rows[2], rows[0], rows[3], rows[1]].filter(
      (row) => row !== undefined,
    );
    expect(slugs(sortRows(shuffled, null))).toEqual(["d", "b", "a", "c"]);
  });

  it("antigos: data crescente e, no empate, o slug", () => {
    expect(slugs(sortRows(rows, "antigos"))).toEqual(["c", "a", "b", "d"]);
  });

  it("votados: votos decrescentes, com 0 incluído, e empate pela data mais recente e pelo slug", () => {
    const votes = { a: 2, b: 2, c: 5 };
    expect(slugs(sortRows(rows, "votados", votes))).toEqual([
      "c",
      "a",
      "b",
      "d",
    ]);
    expect(slugs(sortRows(rows, "votados", { d: 1, c: 1 }))).toEqual([
      "d",
      "c",
      "a",
      "b",
    ]);
  });

  it("não muda a lista de entrada", () => {
    const copy = [...rows];
    sortRows(rows, "antigos");
    expect(rows).toEqual(copy);
  });
});

// A leitura da URL está em search-param.test.ts; aqui, só o nome do parâmetro.
describe("orderFromSearch", () => {
  it("lê o parâmetro ordem entre as ordens disponíveis", () => {
    const all = ["antigos", "votados"] as const;
    expect(orderFromSearch("tag=md&ordem=votados", all)).toBe("votados");
    expect(orderFromSearch("?ordem=xyz", all)).toBeNull();
    expect(orderFromSearch("?ordem=votados", ["antigos"])).toBeNull();
  });
});
