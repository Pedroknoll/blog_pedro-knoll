import { describe, expect, it } from "vitest";

import { KINDS } from "../../src/lib/kind";
import {
  homePath,
  kindPath,
  otherLocale,
  pagePath,
  postPath,
  rssPath,
  switchTarget,
  translatedSegmentPairs,
  tagPath,
} from "../../src/lib/routes";

// O mapa dos segmentos por idioma (ADR-08: o Astro não traduz rotas; T-189).

describe("caminhos por idioma", () => {
  it("o pt-BR fica na raiz, e o inglês sob /en/", () => {
    expect(homePath("pt-br")).toBe("/");
    expect(homePath("en")).toBe("/en/");
    expect(postPath("um-post", "pt-br")).toBe("/blog/um-post/");
    expect(postPath("um-post", "en")).toBe("/en/blog/um-post/");
    expect(tagPath("math", "pt-br")).toBe("/tags/math/");
    expect(tagPath("math", "en")).toBe("/en/tags/math/");
  });

  it("os segmentos traduzidos", () => {
    expect(kindPath("article", "pt-br")).toBe("/artigos/");
    expect(kindPath("prototype", "pt-br")).toBe("/prototipos/");
    expect(kindPath("article", "en")).toBe("/en/articles/");
    expect(kindPath("prototype", "en")).toBe("/en/prototypes/");
    expect(pagePath("blog", "pt-br")).toBe("/blog/");
    expect(pagePath("blog", "en")).toBe("/en/blog/");
    expect(pagePath("topVoted", "pt-br")).toBe("/mais-votados/");
    expect(pagePath("topVoted", "en")).toBe("/en/most-voted/");
    expect(pagePath("startHere", "pt-br")).toBe("/comece-aqui/");
    expect(pagePath("startHere", "en")).toBe("/en/start-here/");
    expect(pagePath("confirmed", "pt-br")).toBe("/inscricao-confirmada/");
    expect(pagePath("confirmed", "en")).toBe("/en/subscription-confirmed/");
  });

  it("segmentos únicos em cada idioma, sem colidir com en", () => {
    for (const locale of ["pt-br", "en"] as const) {
      const kinds = KINDS.map((kind) => kindPath(kind, locale));
      const pages = (
        ["blog", "topVoted", "startHere", "confirmed"] as const
      ).map((key) => pagePath(key, locale));
      const all = [...kinds, ...pages];
      expect(new Set(all).size).toBe(all.length);
    }
    for (const kind of KINDS) expect(kindPath(kind, "pt-br")).not.toBe("/en/");
  });
});

describe("seletor de idioma", () => {
  it("o outro idioma", () => {
    expect(otherLocale("pt-br")).toBe("en");
    expect(otherLocale("en")).toBe("pt-br");
  });

  it("com par, a mesma página; sem par, a home do outro idioma", () => {
    expect(switchTarget("pt-br", "/en/blog/a/")).toBe("/en/blog/a/");
    expect(switchTarget("pt-br", undefined)).toBe("/en/");
    expect(switchTarget("en", "/blog/a/")).toBe("/blog/a/");
    expect(switchTarget("en", undefined)).toBe("/");
  });
});

describe("feed e pares do sitemap [RF-10]", () => {
  it("o feed de cada idioma", () => {
    expect(rssPath("pt-br")).toBe("/rss.xml");
    expect(rssPath("en")).toBe("/en/rss.xml");
  });

  it("as páginas fixas com segmento traduzido", () => {
    expect(translatedSegmentPairs()).toEqual([
      ["/artigos/", "/en/articles/"],
      ["/prototipos/", "/en/prototypes/"],
      ["/mais-votados/", "/en/most-voted/"],
      ["/comece-aqui/", "/en/start-here/"],
      ["/inscricao-confirmada/", "/en/subscription-confirmed/"],
    ]);
  });
});
