import { expect, type Page } from "@playwright/test";

import { literals, type Lang } from "./literals";

// Os posts e as páginas publicados de cada idioma, lidos do build. O
// pt-BR é o padrão; o inglês tem as mesmas funções com `lang` (T-193).

export type PublishedPost = {
  href: string;
  title: string;
};

function normalize(text: string | null) {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

export function isPostPath(path: string, lang: Lang = "pt-BR"): boolean {
  return literals[lang].paths.postPattern.test(path);
}

export function isEnglishPostPath(path: string): boolean {
  return isPostPath(path, "en");
}

export async function titlePostsOnPage(
  page: Page,
  lang: Lang = "pt-BR",
): Promise<PublishedPost[]> {
  const posts: PublishedPost[] = [];
  const links = page.getByRole("heading").getByRole("link");
  const count = await links.count();
  for (let index = 0; index < count; index += 1) {
    const link = links.nth(index);
    const href = await link.getAttribute("href");
    if (!href || !isPostPath(href, lang)) continue;
    posts.push({ href, title: normalize(await link.textContent()) });
  }
  return posts;
}

export async function publishedPosts(
  page: Page,
  lang: Lang = "pt-BR",
): Promise<PublishedPost[]> {
  const response = await page.goto(literals[lang].paths.blog);
  expect(response?.status()).toBe(200);
  const posts = await titlePostsOnPage(page, lang);
  expect(posts.length).toBeGreaterThan(0);
  return posts;
}

// Os posts em inglês, pelos links de /en/blog/.
export async function englishPosts(page: Page): Promise<string[]> {
  return (await publishedPosts(page, "en")).map((post) => post.href);
}

// Cada página de tipo só existe com post publicado do tipo (SPEC §3): a
// primeira que responde 200, na ordem do menu.
export async function firstTypePage(
  page: Page,
  lang: Lang = "pt-BR",
): Promise<string> {
  const { articles, prototypes } = literals[lang].paths;
  for (const path of [articles, prototypes]) {
    const response = await page.goto(path);
    if (response?.status() === 200) return path;
  }
  throw new Error("nenhuma página de tipo responde 200");
}

// A primeira tag de um post publicado, pela lista Tags do post.
async function firstTag(
  page: Page,
  posts: readonly PublishedPost[],
  lang: Lang,
): Promise<string> {
  const pattern = literals[lang].paths.tagPattern;
  for (const post of posts) {
    const response = await page.goto(post.href);
    expect(response?.status(), post.href).toBe(200);
    const links = page
      .getByRole("list", { name: "Tags", exact: true })
      .getByRole("link");
    if ((await links.count()) === 0) continue;
    const href = await links.first().getAttribute("href");
    if (href && pattern.test(href)) return href;
  }
  throw new Error("nenhum post publicado tem lista Tags");
}

// As páginas que as checagens percorrem (RNF-04, RNF-06): a home, os posts,
// a primeira tag deles, a Comece aqui, a inscrição confirmada (T-192) e o
// /blog/ do idioma.
export async function pagesForTheme(
  page: Page,
  lang: Lang = "pt-BR",
): Promise<string[]> {
  const paths = literals[lang].paths;
  const posts = await publishedPosts(page, lang);
  const tag = await firstTag(page, posts, lang);
  return [
    paths.home,
    ...posts.map((post) => post.href),
    tag,
    paths.startHere,
    paths.confirmed,
    paths.blog,
  ];
}

// As páginas em inglês das checagens de qualidade (T-189), com a 404.
export async function englishPages(page: Page): Promise<string[]> {
  return [...(await pagesForTheme(page, "en")), "/en/404.html"];
}
