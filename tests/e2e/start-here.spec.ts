import { BILINGUAL, expect, test } from "./i18n-test";
import { box, open } from "./page-helpers";

// A lista de leitura em inglês fica vazia até os posts reais ganharem o
// inglês: a T-195 tira este fixme.
test.fixme(
  ({ lang }) => lang === "en",
  "T-195: a Comece aqui em inglês ainda não tem a lista de leitura",
);

test("página Comece aqui [RF-14]", BILINGUAL, async ({ page, t }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const response = await page.goto(t.paths.startHere);
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveText(t.startHere);

  const lists = page.locator("[data-reading-list]");
  expect(await lists.count()).toBeGreaterThan(0);
  const items = lists.locator(":scope > li");
  expect(await items.count()).toBeGreaterThan(0);

  const links = lists.getByRole("link");
  const count = await links.count();
  expect(count).toBeGreaterThan(0);
  for (let index = 0; index < count; index += 1) {
    const href = await links.nth(index).getAttribute("href");
    expect(href).toMatch(new RegExp(`^${t.paths.blog}[a-z0-9-]+/$|^https://`));
  }

  // Item de post: o de Recentes da home (SPEC RF-14, T-131), sem votos e
  // sem descrição.
  const posts = items.filter({
    has: page.locator(`a[href^="${t.paths.blog}"]`),
  });
  const postCount = await posts.count();
  expect(postCount).toBeGreaterThan(0);
  for (let index = 0; index < postCount; index += 1) {
    const post = posts.nth(index);
    await expect(post.locator("article time")).toHaveCount(1);
    await expect(post.locator("article h3 a")).toHaveCount(1);
    await expect(post.locator("[data-novo]")).toHaveCount(1);
    await expect(post.locator("[data-reading]")).toContainText(
      t.reading.shownStart,
    );
    await expect(post.locator("[data-vote-value]")).toHaveCount(0);
    await expect(post.locator("[data-description]")).toHaveCount(0);
  }

  const mainLinks = page.locator("main a");
  const mainCount = await mainLinks.count();
  for (let index = 0; index < mainCount; index += 1) {
    const href = (await mainLinks.nth(index).getAttribute("href")) ?? "";
    expect(href).not.toContain("github.com");
  }

  const overflows = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );
  expect(overflows).toBe(false);
});

// No desktop, sem a lateral da home: o h1, a prosa e a lista ocupam a
// largura do container do site (72rem, menos 1rem de cada lado) [RF-14].
test(
  "Comece aqui na largura total do container [RF-14]",
  BILINGUAL,
  async ({ page, t }) => {
    await open(page, t.paths.startHere, 1280);
    const full = 72 * 16 - 2 * 16;
    const main = page.locator("main");
    for (const locator of [
      main.locator("h1"),
      main.locator(".prose p").first(),
      main.locator("[data-reading-list]").first(),
    ]) {
      const { x, width } = await box(locator);
      expect(width).toBeCloseTo(full, 0);
      expect(x).toBeCloseTo((1280 - full) / 2, 0);
    }
  },
);
