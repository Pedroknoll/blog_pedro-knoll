import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import {
  fixtureFormulas,
  fixtureMd,
  fixtureMdx,
  fixtureSemTitulos,
} from "./fixtures";
import { blockGiscus } from "./giscus";
import { BILINGUAL, expect, test, type Lang } from "./i18n-test";
import { open, WIDTHS } from "./page-helpers";

// O widget de giscus.app não entra nestes testes (RF-19, T-28).
test.beforeEach(async ({ page }) => {
  await blockGiscus(page);
});

// Posts relacionados pelas tags (RF-18, T-26). As fixtures têm
// só a tag `fixture` em comum: a ordem é a da data, a mais recente primeiro.
// A contagem de tags em comum e a ausência da seção estão no Vitest
// (`tests/unit/related.test.ts`).

// O terceiro na ordem, a `fixture-mdx`, fica de fora: o teto é 2.
function expected(lang: Lang): string[] {
  return [fixtureSemTitulos.text[lang].title, fixtureFormulas.text[lang].title];
}

function related(page: Page) {
  return page.locator("[data-post-related]");
}

async function openPost(page: Page, lang: Lang, width: number) {
  await open(page, fixtureMd.text[lang].href, width);
}

test.describe("posts relacionados [RF-18]", BILINGUAL, () => {
  test.beforeEach(async ({ page }) => {
    await page.route("**/api/votes", (route) => route.abort());
  });

  test("até 2, nunca o próprio, por data no empate", async ({
    page,
    t,
    lang,
  }) => {
    await openPost(page, lang, 1280);
    const section = related(page);
    await expect(
      section.getByRole("heading", { level: 2, name: t.post.related }),
    ).toBeVisible();
    const titles = section.getByRole("heading", { level: 3 });
    await expect(titles).toHaveText(expected(lang));
    await expect(section.getByText(fixtureMd.text[lang].title)).toHaveCount(0);
    await expect(section.getByText(fixtureMdx.text[lang].title)).toHaveCount(0);
  });

  // T-174: só a data e o título, em todas as larguras.
  test("o item é só a data e o título", async ({ page, t, lang }) => {
    for (const width of WIDTHS) {
      await test.step(`${width}px`, async () => {
        await openPost(page, lang, width);
        const items = related(page).locator("li");
        await expect(items).toHaveCount(2);
        for (let index = 0; index < 2; index += 1) {
          const item = items.nth(index);
          await expect(item.locator("time")).toBeVisible();
          await expect(item.getByRole("link")).toHaveAttribute(
            "href",
            new RegExp(`^${t.paths.blog}fixture-[a-z-]+/$`),
          );
          for (const extra of [
            "[data-description]",
            "[data-reading]",
            "[data-votes]",
            "[data-novo]",
          ]) {
            await expect(item.locator(extra)).toHaveCount(0);
          }
        }
      });
    }
  });

  test("o rótulo em tinta sobre filete em tinta, maior abaixo de sm", async ({
    page,
    lang,
  }) => {
    for (const [width, size, rule] of [
      [360, "15px", "2px"],
      [1280, "12px", "1px"],
    ] as const) {
      await test.step(`${width}px`, async () => {
        await openPost(page, lang, width);
        const label = related(page).getByRole("heading", { level: 2 });
        await expect(label).toHaveCSS("font-size", size);
        await expect(label).toHaveCSS("text-transform", "uppercase");
        await expect(label).toHaveCSS("border-bottom-width", rule);
        await expect(label).toHaveCSS("padding-bottom", "8px");
        const color = await label.evaluate(
          (element) => getComputedStyle(element).color,
        );
        await expect(label).toHaveCSS("border-bottom-color", color);
      });
    }
  });

  test("na coluna do texto, alinhada à prosa", async ({ page, lang }) => {
    for (const width of WIDTHS) {
      await test.step(`${width}px`, async () => {
        await openPost(page, lang, width);
        const prose = await page.locator("[data-pagefind-body]").boundingBox();
        const label = await related(page)
          .getByRole("heading", { level: 2 })
          .boundingBox();
        expect(prose).not.toBeNull();
        expect(label).not.toBeNull();
        expect(Math.abs((label?.x ?? 0) - (prose?.x ?? 0))).toBeLessThan(1);
      });
    }
  });

  test("sem violação do axe na seção", async ({ page, lang }) => {
    await openPost(page, lang, 1280);
    const results = await new AxeBuilder({ page })
      .include("[data-post-related]")
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

test(
  "um só GET de votos preenche o botão; os itens não mostram votos [RF-18, RF-25]",
  BILINGUAL,
  async ({ page, lang }) => {
    let requests = 0;
    await page.route("**/api/votes", async (route) => {
      if (route.request().method() === "GET") requests += 1;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          votes: {
            [fixtureMd.slug]: 5,
            [fixtureFormulas.slug]: 0,
            [fixtureSemTitulos.slug]: 2,
          },
        }),
      });
    });
    await openPost(page, lang, 360);

    const vote = page.locator("[data-post-vote]:visible");
    await expect(vote.locator("[data-vote-count]")).toContainText("5");

    await expect(related(page).locator("[data-votes]")).toHaveCount(0);

    await page.waitForLoadState("networkidle");
    expect(requests).toBe(1);
  },
);
