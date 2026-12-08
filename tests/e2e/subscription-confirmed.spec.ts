import { expect, test, type Page } from "@playwright/test";

import {
  confirmedEnHeading,
  confirmedEnIntro,
  confirmedEnPath,
  confirmedHeading,
  confirmedIntro,
  confirmedPath,
  titled,
} from "./site-literals";

// Inscrição confirmada (RF-24, T-116): para onde o Kit leva o
// leitor depois do double opt-in. Estática, sem script próprio, noindex,
// fora do sitemap e do RSS; a query string do Kit não muda nada. Uma página
// por idioma, cada uma o destino do formulário do Kit dela (T-192).

const PAGES = [
  {
    path: confirmedPath,
    title: "Inscrição confirmada",
    heading: confirmedHeading,
    intro: confirmedIntro,
    links: [
      ["Comece aqui", "/comece-aqui/"],
      ["Artigos", "/artigos/"],
    ],
    notFound: "/404.html",
    rss: "/rss.xml",
  },
  {
    path: confirmedEnPath,
    title: "Subscription confirmed",
    heading: confirmedEnHeading,
    intro: confirmedEnIntro,
    links: [
      ["Start here", "/en/start-here/"],
      ["Articles", "/en/articles/"],
    ],
    notFound: "/en/404.html",
    rss: "/en/rss.xml",
  },
] as const;

type Confirmed = (typeof PAGES)[number];

async function locsOf(text: string): Promise<string[]> {
  return [...text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) =>
    (match[1] ?? "").trim(),
  );
}

async function checkPage(page: Page, confirmed: Confirmed, url: string) {
  const response = await page.goto(url);
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(titled(confirmed.title));
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: confirmed.heading,
      exact: true,
    }),
  ).toHaveCount(1);
  await expect(page.getByText(confirmed.intro, { exact: true })).toHaveCount(1);

  const main = page.locator("main");
  for (const [name, href] of confirmed.links) {
    const link = main.getByRole("link", { name, exact: true });
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute("href", href);
  }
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

for (const confirmed of PAGES) {
  test.describe(`inscrição confirmada em ${confirmed.path}`, () => {
    // Com a query string do Kit, que não muda nada na página.
    test("página de inscrição confirmada [RF-24]", async ({ page }) => {
      await checkPage(
        page,
        confirmed,
        `${confirmed.path}?ck_subscriber_id=123`,
      );
    });

    test("sem script próprio: os mesmos do 404 [RF-24, RNF-02]", async ({
      page,
    }) => {
      const executable =
        'script:not([type="application/ld+json"]):not([type="application/json"])';
      await page.goto(confirmed.notFound);
      const baseline = await page.locator(executable).count();
      await page.goto(confirmed.path);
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
        expect(await child.text()).not.toContain(confirmed.path);
      }
      const rss = await page.request.get(confirmed.rss);
      expect(rss.status()).toBe(200);
      expect(await rss.text()).not.toContain(confirmed.path);
    });
  });
}
