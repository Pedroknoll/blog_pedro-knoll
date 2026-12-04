import { expect, test } from "@playwright/test";

import { diskPosts, tagsOf } from "./disk-posts";
import { fixtureTag } from "./fixtures";
import { open } from "./page-helpers";
import { titlePostsOnPage } from "./published-posts";

test("E2 nenhum card lista tags [RF-02]", async ({ page }) => {
  for (const path of ["/", "/blog/", `/tags/${fixtureTag}/`]) {
    await test.step(path, async () => {
      await open(page, path);
      await expect(
        page
          .locator("article")
          .getByRole("list", { name: "Tags", exact: true }),
      ).toHaveCount(0);
    });
  }
});

// Cada tag publicada: a página existe, com o h1 fora do banner, e lista os
// posts da tag do mais novo ao mais antigo e, no empate, pelo slug.
test("E3 página de cada tag [RF-02]", async ({ page }) => {
  const posts = diskPosts();
  const tags = tagsOf(posts);
  expect(tags.length).toBeGreaterThan(0);

  for (const tag of tags) {
    await test.step(tag, async () => {
      await open(page, `/tags/${tag}/`);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText(`Tag: ${tag}`);
      await expect(page.getByRole("banner").locator("h1")).toHaveCount(0);
      // A busca do layout, o item e a ordenação, mais o script inline e o
      // controle do tema.
      await expect(
        page.locator(
          'script:not([type="application/ld+json"]):not([type="application/json"])',
        ),
      ).toHaveCount(5);

      const expected = posts
        .filter((post) => post.tags.includes(tag))
        .map((post) => `/blog/${post.slug}/`);
      const listed = (await titlePostsOnPage(page)).map((post) => post.href);
      expect(listed).toEqual(expected);
      await expect(page.locator("[data-listing] li")).toHaveCount(
        expected.length,
      );
    });
  }
});
