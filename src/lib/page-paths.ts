// O `getStaticPaths` das rotas dinâmicas, por idioma (P5, ADR-08): o arquivo
// de rota do pt-BR e o de `src/pages/en/` chamam a mesma função. Cada página
// leva o `alternate`, o caminho do par no outro idioma, só quando ele existe
// no build; sem par, o seletor leva à home do outro idioma (SPEC §3).
import type { Locale } from "../i18n/locales";
import { getPublishedPosts, type PublishedPost } from "./getPublishedPosts";
import { kindListings, type Kind } from "./kind";
import { relatedPosts } from "./related";
import { kindPath, kindSlug, otherLocale, postPath, tagPath } from "./routes";
import { collectTags, postsWithTag } from "./tags";

async function withOther(locale: Locale) {
  const other = otherLocale(locale);
  return {
    posts: await getPublishedPosts(locale),
    others: await getPublishedPosts(other),
    other,
  };
}

export type PostPageProps = {
  post: PublishedPost;
  related: PublishedPost[];
  alternate: string | undefined;
};

export async function postStaticPaths(locale: Locale) {
  const { posts, others, other } = await withOther(locale);
  const paired = new Set(others.map((post) => post.id));
  return posts.map((post) => ({
    params: { slug: post.id },
    props: {
      post,
      related: relatedPosts(post, posts),
      alternate: paired.has(post.id) ? postPath(post.id, other) : undefined,
    } satisfies PostPageProps,
  }));
}

export type KindPageProps = {
  kind: Kind;
  posts: PublishedPost[];
  alternate: string | undefined;
};

// A lista de cada tipo existe sempre, nos dois idiomas, e por isso sempre
// tem par; sem post do tipo, a página diz que a lista está vazia (RF-02).
export async function kindStaticPaths(locale: Locale) {
  const posts = await getPublishedPosts(locale);
  const other = otherLocale(locale);
  return kindListings(posts).map(({ kind, posts: listed }) => ({
    params: { tipo: kindSlug(kind, locale) },
    props: {
      kind,
      posts: listed,
      alternate: kindPath(kind, other),
    } satisfies KindPageProps,
  }));
}

export type TagPageProps = {
  tag: string;
  posts: PublishedPost[];
  alternate: string | undefined;
};

export async function tagStaticPaths(locale: Locale) {
  const { posts, others, other } = await withOther(locale);
  const paired = new Set(collectTags(others));
  return collectTags(posts).map((tag) => ({
    params: { tag },
    props: {
      tag,
      posts: postsWithTag(posts, tag),
      alternate: paired.has(tag) ? tagPath(tag, other) : undefined,
    } satisfies TagPageProps,
  }));
}
