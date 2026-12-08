import { describe, expect, it } from "vitest";

import { segmentPairLinks, sitemapOptions } from "../../src/lib/sitemap";

// Os alternativos do sitemap (RF-10, T-190): a opção `i18n` do
// @astrojs/sitemap só junta caminhos iguais depois do prefixo; as páginas com
// segmento traduzido ganham o par pelo `serialize`.

const site = "https://blog.exemplo.com";
const url = (path: string) => `${site}${path}`;

describe("segmentPairLinks", () => {
  it("com as duas páginas no build, o par nos dois sentidos", () => {
    const urls = new Set([url("/artigos/"), url("/en/articles/")]);
    const expected = [
      { url: url("/artigos/"), lang: "pt-BR" },
      { url: url("/en/articles/"), lang: "en" },
    ];
    expect(segmentPairLinks(url("/artigos/"), urls)).toEqual(expected);
    expect(segmentPairLinks(url("/en/articles/"), urls)).toEqual(expected);
  });

  it("sem o par no build, nada", () => {
    const urls = new Set([url("/prototipos/")]);
    expect(segmentPairLinks(url("/prototipos/"), urls)).toBeUndefined();
  });

  it("página sem segmento traduzido, nada", () => {
    const urls = new Set([url("/blog/"), url("/en/blog/")]);
    expect(segmentPairLinks(url("/blog/"), urls)).toBeUndefined();
  });
});

describe("sitemapOptions", () => {
  it("usa a opção i18n com o lang de cada idioma", () => {
    expect(sitemapOptions().i18n).toEqual({
      defaultLocale: "pt-br",
      locales: { "pt-br": "pt-BR", en: "en" },
    });
  });

  it("tira a inscrição confirmada dos dois idiomas e a 404 em inglês", () => {
    const { filter } = sitemapOptions();
    expect(filter(url("/inscricao-confirmada/"))).toBe(false);
    expect(filter(url("/en/subscription-confirmed/"))).toBe(false);
    expect(filter(url("/en/404/"))).toBe(false);
    expect(filter(url("/blog/"))).toBe(true);
  });

  it("o serialize junta o par só do que passou pelo filter", () => {
    const { filter, serialize } = sitemapOptions();
    for (const path of ["/comece-aqui/", "/en/start-here/", "/artigos/"]) {
      filter(url(path));
    }
    expect(serialize({ url: url("/comece-aqui/") })).toEqual({
      url: url("/comece-aqui/"),
      links: [
        { url: url("/comece-aqui/"), lang: "pt-BR" },
        { url: url("/en/start-here/"), lang: "en" },
      ],
    });
    expect(serialize({ url: url("/artigos/") })).toEqual({
      url: url("/artigos/"),
    });
  });

  it("o serialize mantém os links da opção i18n", () => {
    const { serialize } = sitemapOptions();
    const links = [
      { url: url("/blog/"), lang: "pt-BR" },
      { url: url("/en/blog/"), lang: "en" },
    ];
    expect(serialize({ url: url("/blog/"), links })).toEqual({
      url: url("/blog/"),
      links,
    });
  });
});
