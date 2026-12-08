import { getCollection, type CollectionEntry } from "astro:content";

import type { Locale } from "../i18n/locales";
import { selectPublished, shouldShowDrafts } from "./published";
import { localizePost, pairTranslations } from "./translations";

export type LocalizedPost = Omit<CollectionEntry<"translations">, "data"> & {
  data: CollectionEntry<"posts">["data"];
};

// O par é montado em todo build, nos dois idiomas, antes de tirar os
// rascunhos: toda página passa por aqui, e um par inválido quebra o build.
// Em inglês, só os posts com tradução (a obrigatória é a T-195).
export async function getPublishedPosts(
  locale?: "pt-br",
): Promise<CollectionEntry<"posts">[]>;
export async function getPublishedPosts(locale: "en"): Promise<LocalizedPost[]>;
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
