import type { Locator } from "@playwright/test";

import { fixtureMdx } from "./fixtures";
import { BILINGUAL, expect, test } from "./i18n-test";
import { publishedPosts } from "./published-posts";
import { open } from "./page-helpers";

async function activeFlags(img: Locator): Promise<boolean[]> {
  return img
    .locator("rect")
    .evaluateAll((nodes) =>
      nodes.map((node) => node.hasAttribute("data-active")),
    );
}

async function expectGrid(img: Locator, title: string) {
  await expect(img.locator("title")).toHaveText(title);
  await expect(img.locator("rect")).toHaveCount(25);
  await expect
    .poll(() => activeFlags(img))
    .toEqual([true, ...Array.from({ length: 24 }, () => false)]);
}

test.describe("figura sem JavaScript", BILINGUAL, () => {
  test.use({ javaScriptEnabled: false });

  test("figura nos dois modos no HTML, sem JavaScript [RF-09, RNF-04]", async ({
    page,
    t,
    lang,
  }) => {
    const viz = t.viz;
    await open(page, fixtureMdx.text[lang].href);

    const still = page.getByRole("img", {
      name: viz.staticSummary,
      exact: true,
    });
    await expect(still).toHaveCount(1);
    expect(
      await still.evaluate(
        (element) => element.closest("astro-island") !== null,
      ),
    ).toBe(false);
    await expectGrid(still, viz.staticTitle);

    const island = page.locator("astro-island").filter({
      has: page.getByRole("img", {
        name: viz.explorableSummary,
        exact: true,
      }),
    });
    await expect(island).toHaveCount(1);
    await expect(island.getByRole("button")).toHaveCount(2);
    await expect(island).toHaveAttribute("client", "visible");
    const live = island.getByRole("img", {
      name: viz.explorableSummary,
      exact: true,
    });
    await expect(live).toHaveCount(1);
    await expectGrid(live, viz.explorableTitle);
    await expect(
      island.getByRole("button", { name: viz.previous, exact: true }),
    ).toBeDisabled();
    await expect(
      island.getByRole("button", { name: viz.next, exact: true }),
    ).toBeDisabled();
    await expect(island.locator("[aria-live='polite']")).toHaveText(
      viz.cellIdle,
    );
  });
});

// Em todo post publicado (SPEC §8): até 1.000 nós por figura, contando o svg,
// e nenhum accent (prússia) dentro dele; o destaque da figura é highlight.
test("teto de 1.000 nós e sem accent em cada figura [RF-09]", async ({
  page,
}) => {
  let found = 0;
  for (const post of await publishedPosts(page)) {
    await open(page, post.href);
    const figures = page.locator("svg[data-viz]");
    const count = await figures.count();
    for (let index = 0; index < count; index += 1) {
      found += 1;
      const where = `${post.href} figura ${index}`;
      const { nodes, accents } = await figures.nth(index).evaluate((svg) => ({
        nodes: svg.querySelectorAll("*").length + 1,
        accents: [...svg.querySelectorAll("[class]")].filter((node) =>
          /(?:^|\s)(?:fill|stroke)-accent(?:\s|$)/.test(
            node.getAttribute("class") ?? "",
          ),
        ).length,
      }));
      expect.soft(nodes, where).toBeLessThanOrEqual(1000);
      expect.soft(accents, where).toBe(0);
    }
  }
  expect(found).toBeGreaterThan(0);
});
