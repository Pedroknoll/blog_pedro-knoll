import { expect, type Page } from "@playwright/test";

const postHref = /^\/blog\/[a-z0-9-]+\/$/;

export type PublishedPost = {
  href: string;
  title: string;
};

function normalize(text: string | null) {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

export function isPostPath(path: string): boolean {
  return postHref.test(path);
}

export async function titlePostsOnPage(page: Page): Promise<PublishedPost[]> {
  const posts: PublishedPost[] = [];
  const links = page.getByRole("heading").getByRole("link");
  const count = await links.count();
  for (let index = 0; index < count; index += 1) {
    const link = links.nth(index);
    const href = await link.getAttribute("href");
    if (!href || !postHref.test(href)) continue;
    posts.push({ href, title: normalize(await link.textContent()) });
  }
  return posts;
}

export async function publishedPosts(page: Page): Promise<PublishedPost[]> {
  const response = await page.goto("/blog/");
  expect(response?.status()).toBe(200);
  const posts = await titlePostsOnPage(page);
  expect(posts.length).toBeGreaterThan(0);
  return posts;
}

// Cada página de tipo só existe com post publicado do tipo (SPEC §3): a
// primeira que responde 200, na ordem do menu.
const typePaths = ["/artigos/", "/prototipos/"] as const;

export async function firstTypePage(page: Page): Promise<string> {
  for (const path of typePaths) {
    const response = await page.goto(path);
    if (response?.status() === 200) return path;
  }
  throw new Error("nenhuma página de tipo responde 200");
}

export async function pagesForTheme(page: Page): Promise<string[]> {
  const posts = await publishedPosts(page);

  let tag: string | undefined;
  for (const post of posts) {
    const response = await page.goto(post.href);
    expect(response?.status(), post.href).toBe(200);
    const links = page
      .getByRole("list", { name: "Tags", exact: true })
      .getByRole("link");
    if ((await links.count()) === 0) continue;
    const href = await links.first().getAttribute("href");
    if (href && /^\/tags\/[a-z0-9-]+\/$/.test(href)) {
      tag = href;
      break;
    }
  }
  if (!tag) {
    throw new Error("nenhum post publicado tem lista Tags");
  }

  const paths = [
    "/",
    ...posts.map((post) => post.href),
    tag,
    "/comece-aqui/",
    "/inscricao-confirmada/",
    "/blog/",
  ];
  expect(paths[0]).toBe("/");
  for (const post of posts) {
    expect(isPostPath(post.href)).toBe(true);
  }
  expect(tag).toMatch(/^\/tags\/[a-z0-9-]+\/$/);
  expect(paths.at(-1)).toBe("/blog/");
  return paths;
}

const englishPostHref = /^\/en\/blog\/[a-z0-9-]+\/$/;

export function isEnglishPostPath(path: string): boolean {
  return englishPostHref.test(path);
}

const englishTagHref = /^\/en\/tags\/[a-z0-9-]+\/$/;

// As páginas em inglês que as checagens de qualidade percorrem (RNF-04,
// RNF-06; T-189): a home, os posts traduzidos, a primeira tag deles, a Start
// here, a inscrição confirmada (T-192), o /en/blog/ e a 404. Até a T-195, um build sem tradução não tem post
// nem tag em inglês.
// Os posts em inglês, pelos links de /en/blog/.
export async function englishPosts(page: Page): Promise<string[]> {
  const response = await page.goto("/en/blog/");
  expect(response?.status()).toBe(200);
  const links = page.getByRole("heading").getByRole("link");
  return (
    await links.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("href") ?? ""),
    )
  ).filter((href) => englishPostHref.test(href));
}

export async function englishPages(page: Page): Promise<string[]> {
  const posts = await englishPosts(page);

  let tag: string | undefined;
  for (const post of posts) {
    await page.goto(post);
    const href = await page
      .getByRole("list", { name: "Tags", exact: true })
      .getByRole("link")
      .first()
      .getAttribute("href", { timeout: 1000 })
      .catch(() => null);
    if (href && englishTagHref.test(href)) {
      tag = href;
      break;
    }
  }

  return [
    "/en/",
    ...posts,
    ...(tag ? [tag] : []),
    "/en/start-here/",
    "/en/subscription-confirmed/",
    "/en/blog/",
    "/en/404.html",
  ];
}
