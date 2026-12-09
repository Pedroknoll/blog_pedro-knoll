import { BILINGUAL, expect, test } from "./i18n-test";
import { box, open } from "./page-helpers";

test("página Comece aqui [RF-14]", BILINGUAL, async ({ page, t }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const response = await page.goto(t.paths.startHere);
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveText(t.startHere);

  // Sem post publicado, a página ficou sem lista de leituras (T-198); o
  // teste do item da lista volta com ela (T-200).
  await expect(page.locator(".prose p").first()).toBeVisible();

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

// No desktop, sem a lateral da home: o h1 e a prosa ocupam a largura do
// container do site (72rem, menos 1rem de cada lado) [RF-14]. A lista de
// leituras volta a esta conta com ela (T-200).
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
    ]) {
      const { x, width } = await box(locator);
      expect(width).toBeCloseTo(full, 0);
      expect(x).toBeCloseTo((1280 - full) / 2, 0);
    }
  },
);
