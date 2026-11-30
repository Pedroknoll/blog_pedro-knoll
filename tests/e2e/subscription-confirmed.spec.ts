import { expect, test, type Page } from "@playwright/test";

import {
  confirmedHeading,
  confirmedIntro,
  confirmedPath,
  titled,
} from "./site-literals";

// Inscrição confirmada (RF-24, T-116, BRAND §9.14): para onde o Kit leva o
// leitor depois do double opt-in. Estática, sem script próprio, noindex,
// fora do sitemap e do RSS; a query string do Kit não muda nada.

async function locsOf(text: string): Promise<string[]> {
  return [...text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) =>
    (match[1] ?? "").trim(),
  );
}

async function checkPage(page: Page, url: string) {
  const response = await page.goto(url);
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(titled("Inscrição confirmada"));
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: confirmedHeading,
      exact: true,
    }),
  ).toHaveCount(1);
  await expect(page.getByText(confirmedIntro, { exact: true })).toHaveCount(1);

  const main = page.locator("main");
  const start = main.getByRole("link", { name: "Comece aqui", exact: true });
  await expect(start).toHaveCount(1);
  await expect(start).toHaveAttribute("href", "/comece-aqui/");
  const articles = main.getByRole("link", { name: "Artigos", exact: true });
  await expect(articles).toHaveCount(1);
  await expect(articles).toHaveAttribute("href", "/artigos/");
  await expect(main.locator("img, svg")).toHaveCount(0);

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
  const html = await page.content();
  expect(html).not.toContain("ck_subscriber_id");
}

test("página de inscrição confirmada [RF-24]", async ({ page }) => {
  await checkPage(page, confirmedPath);
});

test("ignora a query string do Kit [RF-24]", async ({ page }) => {
  await checkPage(page, `${confirmedPath}?ck_subscriber_id=123`);
});

test("sem script próprio: os mesmos do 404 [RF-24, RNF-02]", async ({
  page,
}) => {
  const executable =
    'script:not([type="application/ld+json"]):not([type="application/json"])';
  await page.goto("/caminho-que-nao-existe/");
  const baseline = await page.locator(executable).count();
  await page.goto(confirmedPath);
  await expect(page.locator(executable)).toHaveCount(baseline);
});

test("fora do sitemap e do RSS [RF-24, RF-10]", async ({ page }) => {
  const index = await page.request.get("/sitemap-index.xml");
  expect(index.status()).toBe(200);
  const children = await locsOf(await index.text());
  expect(children.length).toBeGreaterThan(0);
  for (const loc of children) {
    const child = await page.request.get(new URL(loc).pathname);
    expect(child.status()).toBe(200);
    expect(await child.text()).not.toContain(confirmedPath);
  }
  const rss = await page.request.get("/rss.xml");
  expect(rss.status()).toBe(200);
  expect(await rss.text()).not.toContain(confirmedPath);
});
