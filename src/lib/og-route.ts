import type { APIRoute } from "astro";
import {
  type CssVariable,
  experimental_getFontFileURL,
  fontData,
} from "astro:assets";

import { toLocale, type Locale } from "../i18n/locales";
import { getPublishedPosts, type PublishedPost } from "./getPublishedPosts";
import { needsGeneratedOg } from "./og";
import { renderOgImage, type OgFonts } from "./og-image";

// Ficha OG do post sem capa (RF-16, T-23), em cada idioma: a rota
// `blog/[slug]/og.png.ts` e a de `en/` só chamam estas funções. Com capa, a
// rota não existe.
export async function ogStaticPaths(locale: Locale) {
  const posts: PublishedPost[] = await getPublishedPosts(locale);
  return posts
    .filter((post) => needsGeneratedOg(post.data))
    .map((post) => ({ params: { slug: post.id }, props: { post } }));
}

// As TTF só da OG (astro.config.mjs): o sharp não lê o woff2 das páginas.
async function fontFile(cssVariable: CssVariable, requestUrl: URL) {
  const url = fontData[cssVariable]?.[0]?.src[0]?.url;
  if (!url) throw new Error(`Imagem OG: ${cssVariable} sem arquivo`);
  const response = await fetch(experimental_getFontFileURL(url, requestUrl));
  if (!response.ok) {
    throw new Error(`Imagem OG: ${url} respondeu ${response.status}`);
  }
  return new Uint8Array(await response.arrayBuffer());
}

let fonts: Promise<OgFonts> | undefined;

export const ogImage: APIRoute = async ({
  props,
  url,
  site,
  currentLocale,
}) => {
  const { post } = props as { post: PublishedPost };
  if (site === undefined) throw new Error("Imagem OG: site indefinido");
  fonts ??= Promise.all([
    fontFile("--font-og-display", url),
    fontFile("--font-og-mono", url),
  ]).then(([display, mono]) => ({ display, mono }));
  const png = await renderOgImage(
    {
      title: post.data.title,
      kind: post.data.kind,
      domain: site.host,
      locale: toLocale(currentLocale),
    },
    await fonts,
  );
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
};
