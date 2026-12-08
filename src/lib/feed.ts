// O feed de cada idioma (RF-10): `/rss.xml` com os posts em pt-BR e
// `/en/rss.xml` com os em inglês. As duas rotas só chamam o `rssFeed`.
import rss from "@astrojs/rss";
import type { APIContext } from "astro";

import { LOCALE_META, toLocale, useTranslations } from "../i18n";
import { site } from "../site.config";
import { getPublishedPosts } from "./getPublishedPosts";
import { homePath, rssPath } from "./routes";
import { absoluteUrl, postToRssItem } from "./seo";

export async function rssFeed(context: APIContext) {
  if (context.site === undefined) throw new Error("site indefinido");

  const locale = toLocale(context.currentLocale);
  const posts = await getPublishedPosts(locale);
  const self = absoluteUrl(rssPath(locale), context.site);

  return rss({
    title: site.title,
    description: useTranslations(locale).bio,
    site: absoluteUrl(homePath(locale), context.site),
    xmlns: { atom: "http://www.w3.org/2005/Atom" },
    customData: `<language>${LOCALE_META[locale].rss}</language><atom:link href="${self}" rel="self" type="application/rss+xml"/>`,
    items: posts.map((post) => {
      const item = postToRssItem(post, locale);
      return { ...item, categories: [...item.categories] };
    }),
  });
}
