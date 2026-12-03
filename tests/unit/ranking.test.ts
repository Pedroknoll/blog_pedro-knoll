import { describe, expect, it } from "vitest";

import { rankItemText, rankPosts } from "../../src/lib/ranking";
import type { CatalogEntry } from "../../src/lib/votes-catalog";

function post(slug: string, date: string, title = slug): CatalogEntry {
  return {
    slug,
    title,
    description: `Resumo de ${slug}`,
    date,
    kind: "article",
    minutes: 4,
    tags: ["t"],
  };
}

const catalog = [
  post("novo", "2026-06-01", "Novo"),
  post("empate-b", "2026-05-01", "Empate B"),
  post("empate-a", "2026-05-01", "Empate A"),
  post("antigo", "2026-01-01", "Antigo"),
  post("zero", "2026-07-01", "Zero"),
];

describe("rankPosts", () => {
  it("ignora quem tem menos de 1 voto e quem não está no catálogo", () => {
    const ranked = rankPosts(catalog, {
      novo: 1,
      zero: 0,
      antigo: 2,
      fora: 9,
    });
    expect(ranked.map((item) => item.slug)).toEqual(["antigo", "novo"]);
  });

  it("ordena por votos e, no empate, pela data mais recente e pelo slug", () => {
    const ranked = rankPosts(catalog, {
      novo: 3,
      "empate-b": 3,
      "empate-a": 3,
      antigo: 5,
      zero: 0,
    });
    expect(ranked.map((item) => item.slug)).toEqual([
      "antigo",
      "novo",
      "empate-a",
      "empate-b",
    ]);
  });

  it("limita em 10 e, sem limite, devolve todos os que têm voto", () => {
    const many = Array.from({ length: 12 }, (_, index) => {
      const slug = `p${String(index).padStart(2, "0")}`;
      return post(slug, `2026-01-${String(index + 1).padStart(2, "0")}`);
    });
    const votes = Object.fromEntries(many.map((item) => [item.slug, 1]));
    const limited = rankPosts(many, votes, 10).map((item) => item.slug);
    expect(limited).toEqual([
      "p11",
      "p10",
      "p09",
      "p08",
      "p07",
      "p06",
      "p05",
      "p04",
      "p03",
      "p02",
    ]);
    expect(rankPosts(many, votes).map((item) => item.slug)).toHaveLength(12);
  });
});

describe("rankItemText", () => {
  const item = { ...post("novo", "2026-06-01", "Novo"), minutes: 11 };

  it("dá a posição com dois dígitos, o link, a data e as tags", () => {
    const text = rankItemText(item, 5, 0, new Date("2026-12-01T12:00:00Z"));
    expect(text).toMatchObject({
      slug: "novo",
      position: "01",
      href: "/blog/novo/",
      title: "Novo",
      description: "Resumo de novo",
      tags: "t",
      datetime: "2026-06-01",
      date: "01.jun.2026",
    });
    expect(rankItemText(item, 5, 11, new Date()).position).toBe("12");
  });

  it("marca NOVO só nos 7 dias da data UTC", () => {
    expect(
      rankItemText(item, 1, 0, new Date("2026-06-07T23:00:00Z")).novo,
    ).toBe("NOVO");
    expect(
      rankItemText(item, 1, 0, new Date("2026-06-08T00:00:00Z")).novo,
    ).toBe("");
  });

  it("escreve o tempo como o Card, com o title de leitura", () => {
    const text = rankItemText(item, 1, 0, new Date());
    expect(text.minutes).toBe("11 minutos");
    expect(text.readingTitle).toBe("11 minutos de leitura");
    expect(
      rankItemText({ ...item, minutes: 1 }, 1, 0, new Date()).minutes,
    ).toBe("1 minuto");
  });

  it("dá os votos no plural certo e esconde com menos de 1", () => {
    const now = new Date();
    expect(rankItemText(item, 1, 0, now).votes).toEqual({
      value: "1",
      word: "voto",
      hidden: false,
    });
    expect(rankItemText(item, 4, 0, now).votes).toEqual({
      value: "4",
      word: "votos",
      hidden: false,
    });
    expect(rankItemText(item, 0, 0, now).votes).toEqual({
      value: "0",
      word: "votos",
      hidden: true,
    });
  });
});
