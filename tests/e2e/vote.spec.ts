import type { Page } from "@playwright/test";

import { fixtureMdx } from "./fixtures";
import { BILINGUAL, expect, test, type Lang, type Literals } from "./i18n-test";
import { blockGiscus } from "./giscus";
import { fulfillVotes, WIDTHS } from "./page-helpers";

// O widget de giscus.app não entra nestes testes (RF-19, T-28).
test.beforeEach(async ({ page }) => {
  await blockGiscus(page);
});

const SLUG = fixtureMdx.slug;
const STORAGE_KEY = `pk-vote:${SLUG}`;

// Chrome conta o ponto se ele muda pelo menos 3 px (https://wicg.github.io/layout-instability).
const PIXELS_TO_SIGNIFICANCE = 3;

type VisibleBox = {
  index: number;
  tag: string;
  classes: string;
  top: number;
};

function visibleVote(page: Page) {
  return page.locator("[data-post-vote]:visible");
}

async function openFixture(
  page: Page,
  lang: Lang,
  width: number,
  reveal = true,
) {
  await page.setViewportSize({ width, height: 800 });
  const response = await page.goto(fixtureMdx.text[lang].href);
  expect(response?.status()).toBe(200);
  if (reveal) await revealRail(page);
}

// De lg em diante, com JavaScript, o bloco da lateral nasce escondido e só
// aparece quando o filete do cabeçalho sai da tela (RF-23, T-130).
async function revealRail(page: Page) {
  if ((page.viewportSize()?.width ?? 0) < 1024) return;
  await page.locator("[data-post-header]").evaluate((element) => {
    scrollTo({
      top: element.getBoundingClientRect().bottom + scrollY + 200,
      behavior: "instant",
    });
  });
  await expect(page.locator('[data-post-actions="rail"]')).toHaveAttribute(
    "data-shown",
    "",
  );
}

async function lineHeight(page: Page) {
  return visibleVote(page)
    .locator("[data-vote-line]")
    .evaluate((element) => element.getBoundingClientRect().height);
}

async function visibleBoxes(page: Page) {
  return page.evaluate(() => {
    const elements = [...document.querySelectorAll("body *")];
    const boxes: VisibleBox[] = [];
    for (let index = 0; index < elements.length; index += 1) {
      const element = elements[index];
      if (!element) continue;
      const rect = element.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      if (!(rect.bottom > 0 && rect.top < innerHeight)) continue;
      boxes.push({
        index,
        tag: element.tagName,
        classes: element.getAttribute("class") ?? "",
        top: rect.top,
      });
    }
    return { total: elements.length, boxes };
  });
}

async function topsAt(page: Page, indexes: number[]) {
  return page.evaluate((indexes) => {
    const elements = [...document.querySelectorAll("body *")];
    return {
      total: elements.length,
      tops: indexes.map((index) => {
        const element = elements[index];
        return element ? element.getBoundingClientRect().top : null;
      }),
    };
  }, indexes);
}

// O apêndice pelo nome da região no idioma da página: com o nome errado, o
// teste passaria sem achar o apêndice.
async function afterText(page: Page, t: Literals) {
  const region = t.appendix.region;
  return visibleVote(page).evaluate((vote, name) => {
    const prose = document.querySelector("article > .prose");
    const appendix = document.querySelector(`section[aria-label="${name}"]`);
    if (!prose) return false;
    const followsProse = Boolean(
      prose.compareDocumentPosition(vote) & Node.DOCUMENT_POSITION_FOLLOWING,
    );
    const beforeAppendix =
      appendix === null ||
      Boolean(
        vote.compareDocumentPosition(appendix) &
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    return followsProse && beforeAppendix;
  }, region);
}

test.describe("voto sem JavaScript [RF-25]", BILINGUAL, () => {
  test.use({ javaScriptEnabled: false });

  test("um bloco visível, com o aviso e sem botão", async ({
    page,
    t,
    lang,
  }) => {
    for (const width of WIDTHS) {
      await test.step(`${width}px`, async () => {
        await openFixture(page, lang, width, false);
        const vote = visibleVote(page);
        await expect(page.locator("[data-post-vote]")).toHaveCount(2);
        await expect(vote).toHaveCount(1);
        await expect(vote).toContainText(t.votes.needsJs);
        await expect(vote.getByRole("button")).toHaveCount(0);
        expect(await lineHeight(page)).toBe(36);

        if (width === 1280) {
          await expect(
            page.locator("[data-post-rail] [data-post-vote]:visible"),
          ).toHaveCount(1);
        } else {
          await expect(
            page.locator("[data-post-rail] [data-post-vote]:visible"),
          ).toHaveCount(0);
          expect(await afterText(page, t)).toBe(true);
        }
      });
    }
  });
});

test.describe("voto com JavaScript [RF-25]", BILINGUAL, () => {
  test("a linha do botão tem a mesma altura do aviso", async ({
    page,
    t,
    lang,
  }) => {
    await page.route("**/api/votes", (route) => route.abort());
    for (const width of WIDTHS) {
      await test.step(`${width}px`, async () => {
        await openFixture(page, lang, width);
        await expect(
          visibleVote(page).getByRole("button", { name: t.votes.button }),
        ).toBeVisible();
        expect(await lineHeight(page)).toBe(36);
      });
    }
  });

  // O GET com 7, com 1 (o leitor de tela ouve "voto") e o que falha ("–").
  test("a contagem segue o GET [RF-25]", async ({ page, t, lang }) => {
    for (const { name, body, status, shown, word } of [
      {
        name: "7",
        body: { votes: { [SLUG]: 7 } },
        status: 200,
        shown: "7",
        word: t.votes.many,
      },
      {
        name: "1",
        body: { votes: { [SLUG]: 1 } },
        status: 200,
        shown: "1",
        word: t.votes.one,
      },
      {
        name: "404",
        body: { error: "missing" },
        status: 404,
        shown: "–",
        word: null,
      },
    ]) {
      await page.unrouteAll({ behavior: "ignoreErrors" });
      await blockGiscus(page);
      await page.route("**/api/votes", async (route) => {
        await route.fulfill(fulfillVotes(body, status));
      });
      for (const width of WIDTHS) {
        await test.step(`${name} a ${width}px`, async () => {
          await openFixture(page, lang, width);
          const vote = visibleVote(page);
          const count = vote.locator("[data-vote-count]");
          await expect(
            vote.getByRole("button", { name: t.votes.button }),
          ).toBeVisible();
          await expect(count).toContainText(shown);
          if (word) await expect(count.locator(".sr-only")).toHaveText(word);
          // A contagem fica em tinta (BRAND §4).
          if (name === "7")
            await expect(count).toHaveCSS("color", "rgb(42, 33, 24)");
        });
      }
    }
  });

  test("o POST 200 vira Votado e o reload abre assim", async ({
    page,
    t,
    lang,
  }) => {
    const posted: { contentType: string; body: unknown }[] = [];
    await page.route("**/api/votes", async (route) => {
      const request = route.request();
      if (request.method() === "GET") {
        await route.fulfill(fulfillVotes({ votes: { [SLUG]: 7 } }));
        return;
      }
      posted.push({
        contentType: request.headers()["content-type"] ?? "",
        body: request.postDataJSON(),
      });
      await route.fulfill(fulfillVotes({ slug: SLUG, votes: 8 }));
    });

    for (const [index, width] of WIDTHS.entries()) {
      await test.step(`${width}px`, async () => {
        if (index > 0) {
          await page.evaluate(
            (key) => localStorage.removeItem(key),
            STORAGE_KEY,
          );
        }
        await openFixture(page, lang, width);
        const vote = visibleVote(page);
        const button = vote.getByRole("button", { name: t.votes.button });
        await expect(vote.locator("[data-vote-count]")).toContainText("7");
        await button.click();
        await expect(
          vote.getByRole("button", { name: t.votes.done }),
        ).toBeDisabled();
        await expect(vote.locator("[data-vote-count]")).toContainText("8");
      });
    }

    expect(posted).toHaveLength(WIDTHS.length);
    for (const request of posted) {
      expect(request.contentType).toContain("application/json");
      expect(request.body).toEqual({ slug: SLUG });
    }
    expect(
      await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY),
    ).toBe("1");

    await page.reload();
    await revealRail(page);
    const again = visibleVote(page);
    await expect(
      again.getByRole("button", { name: t.votes.done }),
    ).toBeDisabled();
    await expect(again.locator("[data-vote-count]")).toContainText("7");
  });

  test("POST recusado volta a Votar sem gravar", async ({ page, t, lang }) => {
    for (const status of [429]) {
      await test.step(String(status), async () => {
        await page.unrouteAll({ behavior: "ignoreErrors" });
        await blockGiscus(page);
        await page.route("**/api/votes", async (route) => {
          if (route.request().method() === "GET") {
            await route.fulfill(fulfillVotes({ votes: { [SLUG]: 7 } }));
            return;
          }
          await route.fulfill(fulfillVotes({ error: "no" }, status));
        });
        await openFixture(page, lang, 1280);
        const vote = visibleVote(page);
        const button = vote.getByRole("button", { name: t.votes.button });
        const count = vote.locator("[data-vote-count]");
        await expect(count).toContainText("7");
        await button.click();
        await expect(button).toBeEnabled();
        await expect(button.locator("[data-vote-label]")).toHaveText(
          t.votes.idle,
        );
        await expect(count).toContainText("7");
        expect(await page.evaluate(() => localStorage.length)).toBe(0);
      });
    }
  });

  test("a troca de – pelo número não move elemento visível", async ({
    page,
    t,
    lang,
  }) => {
    for (const width of WIDTHS) {
      await test.step(`${width}px`, async () => {
        await page.unrouteAll({ behavior: "ignoreErrors" });
        await blockGiscus(page);
        let release = () => {};
        const gate = new Promise<void>((resolve) => {
          release = resolve;
        });
        let open = false;
        await page.route("**/api/votes", async (route) => {
          if (!open) await gate;
          await route.fulfill(fulfillVotes({ votes: { [SLUG]: 7 } }));
        });

        await openFixture(page, lang, width);
        const vote = visibleVote(page);
        const button = vote.getByRole("button", { name: t.votes.button });
        await button.scrollIntoViewIfNeeded();
        await expect(button).toBeVisible();
        const count = vote.locator("[data-vote-count]");
        await expect(count).toBeVisible();
        await expect(count).toContainText("–");
        await page.evaluate(() => document.fonts.ready);

        const before = await visibleBoxes(page);
        open = true;
        release();
        await expect(count).toContainText("7");
        await page.evaluate(
          () =>
            new Promise<void>((resolve) => {
              requestAnimationFrame(() => {
                requestAnimationFrame(() => resolve());
              });
            }),
        );

        const after = await topsAt(
          page,
          before.boxes.map((box) => box.index),
        );
        expect(after.total).toBe(before.total);
        const moved = [];
        for (let index = 0; index < before.boxes.length; index += 1) {
          const box = before.boxes[index];
          const topAfter = after.tops[index];
          if (!box || typeof topAfter !== "number") continue;
          const delta = topAfter - box.top;
          if (Math.abs(delta) >= PIXELS_TO_SIGNIFICANCE) {
            moved.push({ tag: box.tag, classes: box.classes, delta });
          }
        }
        expect(moved).toEqual([]);
      });
    }
  });
});
