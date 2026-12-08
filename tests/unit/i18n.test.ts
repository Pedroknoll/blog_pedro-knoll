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
