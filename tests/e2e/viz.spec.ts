import { expect, test, type Locator } from "@playwright/test";

import { fixtureMdx } from "./fixtures";
import { publishedPosts } from "./published-posts";
import {
  vizCellIdle,
  vizExplorableSummary,
  vizExplorableTitle,
  vizNext,
  vizPrevious,
  vizStaticSummary,
  vizStaticTitle,
} from "./site-literals";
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

test.describe("figura sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("figura nos dois modos no HTML, sem JavaScript [RF-09, RNF-04]", async ({
    page,
  }) => {
    await open(page, fixtureMdx.href);

    const still = page.getByRole("img", {
      name: vizStaticSummary,
      exact: true,
    });
    await expect(still).toHaveCount(1);
    expect(
      await still.evaluate(
        (element) => element.closest("astro-island") !== null,
      ),
    ).toBe(false);
    await expectGrid(still, vizStaticTitle);

    const island = page.locator("astro-island").filter({
      has: page.getByRole("img", {
        name: vizExplorableSummary,
        exact: true,
      }),
    });
    await expect(island).toHaveCount(1);
    await expect(island.getByRole("button")).toHaveCount(2);
    await expect(island).toHaveAttribute("client", "visible");
    const live = island.getByRole("img", {
      name: vizExplorableSummary,
      exact: true,
    });
    await expect(live).toHaveCount(1);
    await expectGrid(live, vizExplorableTitle);
    await expect(
      island.getByRole("button", { name: vizPrevious, exact: true }),
    ).toBeDisabled();
    await expect(
      island.getByRole("button", { name: vizNext, exact: true }),
    ).toBeDisabled();
    await expect(island.locator("[aria-live='polite']")).toHaveText(
      vizCellIdle,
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
