import { BILINGUAL, expect, test } from "./i18n-test";
import { titled } from "./site-literals";

test("página 404 [SPEC §3, RF-12]", BILINGUAL, async ({ page, t }) => {
  const response = await page.goto(t.paths.notFound.path);
  expect(response?.status()).toBe(t.paths.notFound.status);
  await expect(page).toHaveTitle(titled(t.notFound.title));
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: t.notFound.heading,
      exact: true,
    }),
  ).toHaveCount(1);
  await expect(page.getByText(t.notFound.intro, { exact: true })).toHaveCount(
    1,
  );
  const back = page.getByRole("link", {
    name: t.notFound.back,
    exact: true,
  });
  await expect(back).toHaveCount(1);
  await expect(back).toHaveAttribute("href", t.paths.home);
  const svg = page.locator('main svg[aria-hidden="true"]');
  await expect(svg).toHaveCount(1);
  await expect(svg.locator("text")).toHaveText(t.notFound.figure);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
});

// Rotas que não existem: post, tag, e as que a SPEC tirou (`/tipos/` e
// `/page/[n]`, RF-02). Só em pt-BR: o `astro preview` serve a 404 do pt-BR
// também nos caminhos `/en/`.
test("rotas inexistentes respondem 404 [RF-02, RF-04]", async ({ page, t }) => {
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
        name: t.notFound.heading,
        exact: true,
      }),
      path,
    ).toHaveCount(1);
  }
});
