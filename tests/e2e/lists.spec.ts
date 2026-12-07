import { expect, test, type Page } from "@playwright/test";

import { diskPosts } from "./disk-posts";
import { homeGreeting } from "./site-literals";
import { fixtureTag } from "./fixtures";
import { box, expectIconAboveHeading, hrefOf, open } from "./page-helpers";

async function listedHrefs(page: Page) {
  return page
    .locator("[data-listing] article :is(h2, h3) a")
    .evaluateAll((nodes) => nodes.map((anchor) => anchor.getAttribute("href")));
}

async function expectListPage(
  page: Page,
  listPath: string,
  heading: string,
  slugs: string[],
  icon: boolean,
) {
  await open(page, listPath);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(
    page.getByRole("heading", { level: 1, name: heading, exact: true }),
  ).toHaveCount(1);
  await expect(
    page.getByRole("heading", { level: 1, name: homeGreeting, exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("list", { name: "Links do autor", exact: true }),
  ).toHaveCount(0);
  // O h2 é o rótulo `/ LISTAGEM` e o h3, o título do post (T-131, RF-02).
  await expect(page.locator("[data-listing] article h2")).toHaveCount(0);
  await expect(page.locator("[data-list-section] h2")).toHaveText("/ LISTAGEM");
  const headings = page.locator("[data-listing] article h3");
  await expect(headings).toHaveCount(slugs.length);
  expect(await listedHrefs(page)).toEqual(slugs.map(hrefOf));

  const h1 = page.getByRole("heading", { level: 1 });
  if (icon) {
    await expectIconAboveHeading(h1);
  } else {
    await expect(h1.locator("svg")).toHaveCount(0);
  }
}

test("listas inteiras [RF-01, RF-02]", async ({ page }) => {
  const posts = diskPosts();
  expect(posts.length).toBeGreaterThan(0);
  const articles = posts.filter((post) => post.kind === "article");
  const prototypes = posts.filter((post) => post.kind === "prototype");
  expect(articles.length).toBeGreaterThan(0);
  expect(prototypes.length).toBeGreaterThan(0);

  await expectListPage(
    page,
    "/blog/",
    "Blog",
    posts.map((post) => post.slug),
    false,
  );
  await expectListPage(
    page,
    "/artigos/",
    "Artigos",
    articles.map((post) => post.slug),
    true,
  );
  await expectListPage(
    page,
    "/prototipos/",
    "Protótipos",
    prototypes.map((post) => post.slug),
    true,
  );
});

// O hover, o foco e o movimento reduzido do item estão no list-item.spec.ts
// (T-131): sem a queda para 0,35.

// A lateral das listas com ícone (T-176, RF-02): a linha que apresenta a
// página fica entre o h1 e a contagem; /blog/ e as tags não têm. O h1 das
// listas é 36 px abaixo de sm e 40 px de sm em diante, e "Mais votados" cabe
// numa linha na lateral de 15rem.
const intros: [string, string | null][] = [
  ["/artigos/", "Ideias explicadas do problema ao resultado."],
  ["/prototipos/", "Coisas construídas e funcionando, e onde quebram."],
  ["/mais-votados/", "Por votos dos leitores. Empate vai para o mais recente."],
  ["/blog/", null],
  [`/tags/${fixtureTag}/`, null],
];

test("a linha de apresentação e o h1 da lateral [RF-02]", async ({ page }) => {
  for (const [width, size] of [
    [360, "36px"],
    [1280, "40px"],
  ] as const) {
    for (const [listPath, intro] of intros) {
      await test.step(`${listPath} ${width}px`, async () => {
        await page.setViewportSize({ width, height: 800 });
        await open(page, listPath);
        const h1 = page.getByRole("heading", { level: 1 });
        await expect(h1).toHaveCSS("font-size", size);
        const line = page.locator("[data-list-intro]");
        if (intro === null) {
          await expect(line).toHaveCount(0);
          return;
        }
        await expect(line).toHaveText(intro);
        const [title, text, count] = await Promise.all([
          box(h1),
          box(line),
          box(page.locator("[data-count]")),
        ]);
        expect(text.y).toBeGreaterThanOrEqual(title.y + title.height);
        expect(count.y).toBeGreaterThanOrEqual(text.y + text.height);
      });
    }
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page, "/mais-votados/");
  const lines = await page.getByRole("heading", { level: 1 }).evaluate((h1) => {
    const range = document.createRange();
    range.selectNodeContents(h1);
    const svg = h1.querySelector("svg");
    if (svg) range.setStartAfter(svg);
    const rects = [...range.getClientRects()].filter((rect) => rect.width > 0);
    return new Set(rects.map((rect) => Math.round(rect.top))).size;
  });
  expect(lines).toBe(1);
  // A frase do empate fica só na lateral (T-176).
  await expect(page.locator("[data-list-section]")).not.toContainText("Empate");
});
