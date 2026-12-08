import { describe, expect, it } from "vitest";

import { useTranslations } from "../../src/i18n";
import { commonStrings } from "../../src/i18n/common";
import {
  LOCALE_META,
  localeFromHtmlLang,
  postFileLocale,
  toLocale,
} from "../../src/i18n/locales";

describe("toLocale", () => {
  it("sem i18n no astro.config, o idioma é o pt-BR", () => {
    expect(toLocale(undefined)).toBe("pt-br");
  });

  it("aceita os ids do Astro e recusa o resto", () => {
    expect(toLocale("pt-br")).toBe("pt-br");
    expect(toLocale("en")).toBe("en");
    expect(toLocale("fr")).toBe("pt-br");
  });
});

describe("localeFromHtmlLang", () => {
  it("lê o lang do <html>", () => {
    expect(localeFromHtmlLang("pt-BR")).toBe("pt-br");
    expect(localeFromHtmlLang("en")).toBe("en");
    expect(localeFromHtmlLang("")).toBe("pt-br");
  });
});

describe("postFileLocale", () => {
  it("index.en.md(x) é a tradução", () => {
    expect(postFileLocale("src/content/posts/a/index.en.mdx")).toBe("en");
    expect(postFileLocale("src/content/posts/a/index.en.md")).toBe("en");
    expect(postFileLocale("src/content/posts/a/index.mdx")).toBe("pt-br");
    expect(postFileLocale("src/content/posts/a/notas.en.md")).toBe("pt-br");
  });
});

describe("LOCALE_META", () => {
  it("cada formato escreve o pt-BR do seu jeito", () => {
    expect(LOCALE_META["pt-br"]).toEqual({
      htmlLang: "pt-BR",
      og: "pt_BR",
      rss: "pt-br",
      giscus: "pt",
    });
    expect(LOCALE_META.en).toEqual({
      htmlLang: "en",
      og: "en_US",
      rss: "en",
      giscus: "en",
    });
  });
});

describe("dicionário en (BRAND §10)", () => {
  const t = useTranslations("en");
  const ptBr = useTranslations("pt-br");

  it("tem as mesmas chaves do pt-BR, sem cair nele", () => {
    expect(Object.keys(t).sort()).toEqual(Object.keys(ptBr).sort());
    expect(t.bio).toBe("Lessons and experiments in AI");
    expect(t.nav.startHere).toBe("Start here");
    expect(commonStrings("en").novo).toBe(t.novo);
  });

  it("meses, minutos e leitura", () => {
    expect(t.months).toEqual([
      "jan",
      "feb",
      "mar",
      "apr",
      "may",
      "jun",
      "jul",
      "aug",
      "sep",
      "oct",
      "nov",
      "dec",
    ]);
    expect(t.minutes(1)).toBe("1 minute");
    expect(t.minutes(11)).toBe("11 minutes");
    expect(t.reading(11)).toBe("11-minute read");
    expect(t.reading(1)).toBe("1-minute read");
    expect(ptBr.reading(11)).toBe("11 minutos de leitura");
  });

  it("contagens e plurais", () => {
    expect(t.voteWord(1)).toBe("vote");
    expect(t.voteWord(0)).toBe("votes");
    expect(t.count(2, 5, "articles")).toBe("2 of 5 articles");
    expect(t.allLink(1, t.postNoun)).toBe("The only post");
    expect(t.allLink(5, t.postNoun)).toBe("All 5 posts");
    expect(t.heatmap.decimal).toBe(".");
  });

  it("os ids do apêndice e das citações", () => {
    expect(t.appendix.id("a")).toBe("appendix-a");
    expect(t.appendix.citationsId).toBe("citations");
  });
});

describe("dicionário pt-BR", () => {
  const t = useTranslations("pt-br");

  it("traz a parte comum", () => {
    expect(commonStrings("pt-br").novo).toBe(t.novo);
    expect(t.months).toHaveLength(12);
  });

  it("plurais", () => {
    expect(t.minutes(1)).toBe("1 minuto");
    expect(t.minutes(2)).toBe("2 minutos");
    expect(t.voteWord(1)).toBe("voto");
    expect(t.voteWord(0)).toBe("votos");
  });
});
