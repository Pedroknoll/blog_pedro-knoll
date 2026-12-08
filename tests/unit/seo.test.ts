import { describe, expect, it } from "vitest";

import {
  absoluteUrl,
  blogPostingJsonLd,
  jsonLdScript,
  languageAlternates,
  pageTitle,
  postToRssItem,
} from "../../src/lib/seo";
import { authorName, homeTitle, siteTitle, titled } from "../e2e/site-literals";

const site = { title: siteTitle, author: { name: authorName } };

describe("U1 pageTitle", () => {
  it("monta o title da home sem page", () => {
    expect(pageTitle({}, site)).toBe(homeTitle);
  });

  it("monta o title do post", () => {
    expect(pageTitle({ page: "Por que este blog existe" }, site)).toBe(
      titled("Por que este blog existe"),
    );
  });
});

describe("U2 absoluteUrl", () => {
  const path = "/blog/exemplo/";

  it("ignora a barra final do site", () => {
    expect(absoluteUrl(path, "https://blog.exemplo.com")).toBe(
      "https://blog.exemplo.com/blog/exemplo/",
    );
    expect(absoluteUrl(path, "https://blog.exemplo.com/")).toBe(
      absoluteUrl(path, "https://blog.exemplo.com"),
    );
  });

  it("rejeita caminho sem barra inicial", () => {
    expect(() =>
      absoluteUrl("blog/exemplo/", "https://blog.exemplo.com"),
    ).toThrow("path sem / inicial");
  });

  it("rejeita site indefinido", () => {
    expect(() => absoluteUrl(path, undefined)).toThrow("site indefinido");
  });
});

describe("U3 blogPostingJsonLd", () => {
  const pubDate = new Date("2026-10-16T00:00:00.000Z");
  const updatedDate = new Date("2026-10-18T00:00:00.000Z");
  const canonical = "https://blog.exemplo.com/blog/exemplo/";

  it("inclui image e dateModified quando há capa e updatedDate", () => {
    const description =
      "Descrição longa o bastante para o exemplo do teste unitário.";
    const obj = blogPostingJsonLd({
      title: "Com capa",
      description,
      pubDate,
      updatedDate,
      authorName,
      canonical,
      image: "https://blog.exemplo.com/capa.jpg",
      inLanguage: "pt-BR",
    });

    expect(obj["@context"]).toBe("https://schema.org");
    expect(obj["@type"]).toBe("BlogPosting");
    expect(obj.description).toBe(description);
    expect(obj.image).toEqual(["https://blog.exemplo.com/capa.jpg"]);
    expect(obj.dateModified).toBe(updatedDate.toISOString());
    expect(obj.headline).toBe("Com capa");
    expect(obj.url).toBe(obj.mainEntityOfPage);
    expect(obj.url).toBe(canonical);
    expect(obj.author).toEqual({ "@type": "Person", name: authorName });
    expect(obj.inLanguage).toBe("pt-BR");
    expect(obj.datePublished).toBe(pubDate.toISOString());
  });

  it("omite image e dateModified quando os dois faltam", () => {
    const obj = blogPostingJsonLd({
      title: "Sem capa",
      description: "Outra descrição longa o bastante para o exemplo do teste.",
      pubDate,
      authorName,
      canonical,
      inLanguage: "pt-BR",
    });

    expect("image" in obj).toBe(false);
    expect("dateModified" in obj).toBe(false);
    expect(obj.headline).toBe("Sem capa");
    expect(obj.url).toBe(obj.mainEntityOfPage);
    expect(obj.author).toEqual({ "@type": "Person", name: authorName });
    expect(obj.inLanguage).toBe("pt-BR");
  });
});

describe("U4 postToRssItem", () => {
  const pubDate = new Date("2026-10-16T00:00:00.000Z");

  it("monta link, pubDate e categories", () => {
    const item = postToRssItem(
      {
        id: "2026-10-por-que-este-blog",
        data: {
          title: "Por que este blog existe",
          description: "Descrição do item.",
          pubDate,
          tags: ["meta", "astro"],
        },
      },
      "pt-br",
    );

    expect(item.link).toBe("/blog/2026-10-por-que-este-blog/");
    expect(item.pubDate).toBe(pubDate);
    expect(item.categories).toEqual(["meta", "astro"]);
    expect(item.title).toBe("Por que este blog existe");
    expect(item.description).toBe("Descrição do item.");
  });

  it("devolve categories vazio quando o post não tem tags", () => {
    const item = postToRssItem(
      {
        id: "sem-tags",
        data: {
          title: "Sem tags",
          description: "Descrição do item.",
          pubDate,
          tags: [],
        },
      },
      "pt-br",
    );

    expect(item.categories).toEqual([]);
    expect(item.link).toBe("/blog/sem-tags/");
  });
});

describe("U5 jsonLdScript", () => {
  it("escapa < para o script não fechar", () => {
    const raw = jsonLdScript({ headline: "a</script><b>" });

    expect(raw).not.toContain("</script");
    expect(JSON.parse(raw)).toEqual({ headline: "a</script><b>" });
  });
});

describe("U6 languageAlternates [RF-12]", () => {
  it("com par, um link por idioma e o x-default no pt-BR", () => {
    const expected = [
      { hreflang: "pt-BR", path: "/artigos/" },
      { hreflang: "en", path: "/en/articles/" },
      { hreflang: "x-default", path: "/artigos/" },
    ];
    expect(
      languageAlternates({
        path: "/artigos/",
        alternate: "/en/articles/",
        locale: "pt-br",
      }),
    ).toEqual(expected);
    expect(
      languageAlternates({
        path: "/en/articles/",
        alternate: "/artigos/",
        locale: "en",
      }),
    ).toEqual(expected);
  });

  it("sem par, nenhum", () => {
    expect(
      languageAlternates({
        path: "/blog/so-em-pt/",
        alternate: undefined,
        locale: "pt-br",
      }),
    ).toEqual([]);
  });
});
