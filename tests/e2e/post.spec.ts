import { expect, test } from "@playwright/test";

import { titlePostsOnPage } from "./published-posts";

test.describe("página do post [RF-04]", () => {
  test("o primeiro post da home abre a página dele", async ({ page }) => {
    await page.goto("/");
    const [post] = await titlePostsOnPage(page);
    expect(post).toBeDefined();
    if (!post) return;
    await page
      .getByRole("heading")
      .getByRole("link", { name: post.title, exact: true })
      .click();
    await expect(page).toHaveURL(post.href);
    await expect(page.locator("h1")).toHaveText(post.title);
  });
});
