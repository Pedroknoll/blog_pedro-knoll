import { expect, test } from "@playwright/test";

import { notFoundHeading, notFoundIntro, titled } from "./site-literals";

test("página 404 [SPEC §3, RF-12]", async ({ page }) => {
  const response = await page.goto("/caminho-que-nao-existe/");
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle(titled("Página não encontrada"));
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: notFoundHeading,
      exact: true,
    }),
  ).toHaveCount(1);
  await expect(page.getByText(notFoundIntro, { exact: true })).toHaveCount(1);
  const back = page.getByRole("link", {
    name: "Voltar ao início",
    exact: true,
  });
  await expect(back).toHaveCount(1);
  await expect(back).toHaveAttribute("href", "/");
  const svg = page.locator('main svg[aria-hidden="true"]');
  await expect(svg).toHaveCount(1);
  await expect(svg).toContainText("nó não encontrado");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
});

// Rotas que não existem: post, tag, e as que a SPEC tirou (`/tipos/` e
// `/page/[n]`, RF-02).
test("rotas inexistentes respondem 404 [RF-02, RF-04]", async ({ page }) => {
  for (const path of [
    "/blog/nao-existe/",
    "/tags/tag-que-nao-existe/",
    "/tipos/",
    "/tipos/artigos/",
    "/page/1/",
    "/page/2/",
  ]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: notFoundHeading,
        exact: true,
      }),
      path,
    ).toHaveCount(1);
  }
});
