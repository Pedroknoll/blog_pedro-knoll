import { diskPosts } from "./disk-posts";
import { fixtureMd, fixtureSemTitulos } from "./fixtures";
import { BILINGUAL, expect, test, type Lang } from "./i18n-test";
import {
  expectIconAboveHeading,
  fulfillVotes,
  nextFrames,
  WIDTHS,
} from "./page-helpers";

const PIXELS_TO_SIGNIFICANCE = 3;

// Todo post publicado do idioma com voto; a fixture md em primeiro.
function votesIn(lang: Lang): Record<string, number> {
  return Object.fromEntries(
    diskPosts({ lang }).map((post) => [
      post.slug,
      post.slug === fixtureMd.slug
        ? 4
        : post.slug === fixtureSemTitulos.slug
          ? 3
          : 1,
    ]),
  );
}

test.describe("mais votados [RF-01, RF-02]", BILINGUAL, () => {
  test("h1 com o fogo", async ({ page, t }) => {
    const response = await page.goto(t.paths.mostVoted);
    expect(response?.status()).toBe(200);
    const h1 = page.getByRole("heading", {
      level: 1,
      name: t.lists.mostVoted,
      exact: true,
    });
    await expect(h1).toHaveCount(1);
    await expectIconAboveHeading(h1);
  });

  // A ordem, o valor e o plural do item estão no list-item.spec; aqui, que a
  // lista traz todo post votado, sem teto, e nenhum sem voto.
  test("lista inteira, só com os posts votados", async ({ page, t, lang }) => {
    const votes = votesIn(lang);
    await page.route("**/api/votes", async (route) => {
      await route.fulfill(fulfillVotes({ votes }));
    });
    await page.goto(t.paths.mostVoted);
    const items = page.locator("[data-ranking] article");
    await expect(items).toHaveCount(Object.keys(votes).length);
    const count = await items.count();
    for (let index = 0; index < count; index += 1) {
      const value = items.nth(index).locator("[data-vote-value]");
      await expect(value).toHaveText(/^[1-9]\d*$/);
    }
  });

  test("o GET no topo não move o h1", async ({ page, t, lang }) => {
    const votes = votesIn(lang);
    for (const width of WIDTHS) {
      await test.step(`${width}px`, async () => {
        await page.unrouteAll({ behavior: "ignoreErrors" });
        let release = () => {};
        const gate = new Promise<void>((resolve) => {
          release = resolve;
        });
        let open = false;
        await page.route("**/api/votes", async (route) => {
          if (!open) await gate;
          await route.fulfill(fulfillVotes({ votes }));
        });
        await page.setViewportSize({ width, height: 800 });
        await page.goto(t.paths.mostVoted);
        await expect(page.locator("main")).toContainText(
          t.lists.rankingNeedsJs,
        );
        await page.evaluate(() => document.fonts.ready);
        const h1 = page.getByRole("heading", { level: 1 });
        const before = await h1.evaluate(
          (element) => element.getBoundingClientRect().top,
        );
        open = true;
        release();
        await expect(page.locator("[data-ranking] article")).not.toHaveCount(0);
        await nextFrames(page);
        const after = await h1.evaluate(
          (element) => element.getBoundingClientRect().top,
        );
        expect(Math.abs(after - before)).toBeLessThan(PIXELS_TO_SIGNIFICANCE);
      });
    }
  });

  test("com a página rolada, o footer desce com a lista", async ({
    page,
    t,
    lang,
  }) => {
    const votes = votesIn(lang);
    await page.setViewportSize({ width: 360, height: 800 });
    let release = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    let open = false;
    await page.route("**/api/votes", async (route) => {
      if (!open) await gate;
      await route.fulfill(fulfillVotes({ votes }));
    });
    await page.goto(t.paths.mostVoted);
    const footer = page.getByRole("contentinfo");
    await footer.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    const before = await footer.evaluate(
      (element) => element.getBoundingClientRect().top,
    );
    open = true;
    release();
    await expect(page.locator("[data-ranking] article")).not.toHaveCount(0);
    await nextFrames(page);
    const after = await footer.evaluate(
      (element) => element.getBoundingClientRect().top,
    );
    expect(after - before).toBeGreaterThan(PIXELS_TO_SIGNIFICANCE);
  });
});

test.describe("mais votados sem JavaScript [RF-01]", BILINGUAL, () => {
  test.use({ javaScriptEnabled: false });

  test("só o aviso", async ({ page, t }) => {
    const response = await page.goto(t.paths.mostVoted);
    expect(response?.status()).toBe(200);
    await expect(page.locator("main")).toContainText(t.lists.rankingNeedsJs);
    await expect(page.getByLabel(t.lists.filterBy)).toBeDisabled();
    await expect(page.locator(`a[href^="${t.paths.tag("")}"]`)).toHaveCount(0);
    await expect(page.locator("[data-ranking] article")).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText(t.lists.noVotes);
  });
});
