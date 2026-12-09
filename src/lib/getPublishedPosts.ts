import { getCollection, render, type CollectionEntry } from "astro:content";

import type { Locale } from "../i18n/locales";
import { selectPublished, shouldShowDrafts } from "./published";
import { localizePost, pairTranslations } from "./translations";

export type LocalizedPost = Omit<CollectionEntry<"translations">, "data"> & {
  data: CollectionEntry<"posts">["data"];
};

// O post de uma página, no idioma dela: o original ou a tradução.
export type PublishedPost = CollectionEntry<"posts"> | LocalizedPost;

// O par é montado em todo build, nos dois idiomas, antes de tirar os
// rascunhos: toda página passa por aqui, e um par inválido quebra o build.
// Todo post publicado tem tradução; o rascunho, só se tiver o inglês.
export async function getPublishedPosts(
  locale?: "pt-br",
): Promise<CollectionEntry<"posts">[]>;
export async function getPublishedPosts(locale: "en"): Promise<LocalizedPost[]>;
export async function getPublishedPosts(
  locale: Locale,
): Promise<PublishedPost[]>;
export async function getPublishedPosts(locale: Locale = "pt-br") {
  const posts = await getCollection("posts");
  const pairs = pairTranslations(posts, await getCollection("translations"));
  const published = selectPublished(
    posts,
    shouldShowDrafts(import.meta.env.SHOW_DRAFTS),
  );
  if (locale === "pt-br") return published;
  return published.flatMap((post) => {
    const translation = pairs.get(post.id);
    return translation ? [localizePost(post, translation)] : [];
  });
}

// O `render()` do post no idioma dele. Na tradução, o `render()` lê o
// `filePath`, o `rendered` e o `deferredRender` da entrada em inglês, e não o
// `data`, que traz os campos do original por baixo (`localizePost`).
export function renderPost(post: PublishedPost) {
  if (post.collection === "posts") return render(post);
  return render(post as unknown as CollectionEntry<"translations">);
}
