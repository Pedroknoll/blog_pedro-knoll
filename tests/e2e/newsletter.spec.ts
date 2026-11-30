import fs from "node:fs";
import path from "node:path";

import { expect, test, type Page } from "@playwright/test";

import { policyOf, readCspViolations, serveDocument, watchCsp } from "./csp";
import { fixtureMdx } from "./fixtures";
import { blockGiscus } from "./giscus";
import {
  newsletterAction,
  newsletterButton,
  newsletterItems,
  newsletterPlaceholder,
  newsletterTitle,
} from "./site-literals";

// Newsletter no Kit (RF-24, RNF-06, T-116, BRAND §9.14): formulário HTML do
// próprio site, sem o script do Kit, com um só campo. Nenhum teste fala com
// o Kit: o envio é atendido por page.route.

const KIT = /^https:\/\/([a-z0-9-]+\.)*(kit|convertkit)\.com\//;
const PAGES = ["/", fixtureMdx.href];

function newsletter(page: Page) {
  return page.locator("[data-newsletter]");
}

test.beforeEach(async ({ page }) => {
  await blockGiscus(page);
  await page.route("**/api/votes", (route) => route.abort());
});

for (const pathname of PAGES) {
  test.describe(`newsletter em ${pathname} [RF-24]`, () => {
    test("um formulário com um só campo, sem o script do Kit", async ({
      page,
    }) => {
      const kitRequests: string[] = [];
      page.on("request", (request) => {
        if (KIT.test(request.url())) kitRequests.push(request.url());
      });
      const response = await page.goto(pathname);
      expect(response?.status()).toBe(200);

      const block = newsletter(page);
      await expect(block).toHaveCount(1);
      await expect(
        block.getByRole("heading", { level: 2, name: newsletterTitle }),
      ).toHaveCount(1);
      await expect(
        block.getByText("/ NEWSLETTER", { exact: true }),
      ).toHaveCount(1);
      const items = block.getByRole("listitem");
      await expect(items).toHaveCount(newsletterItems.length);
      for (const [index, item] of newsletterItems.entries()) {
        await expect(items.nth(index)).toContainText(`1 ${item}`);
      }
      const form = block.locator("form");
      await expect(form).toHaveCount(1);
      await expect(form).toHaveAttribute("method", "post");
      await expect(form).toHaveAttribute("action", newsletterAction);

      const fields = form.locator("input, select, textarea");
      await expect(fields).toHaveCount(1);
      const email = form.getByRole("textbox", { name: "E-mail" });
      await expect(email).toHaveAttribute("type", "email");
      await expect(email).toHaveAttribute("name", "email_address");
      await expect(email).toHaveAttribute("required", "");
      await expect(email).toHaveAttribute("autocomplete", "email");
      await expect(email).toHaveAttribute("placeholder", newsletterPlaceholder);
      await expect(
        form.getByRole("button", { name: newsletterButton, exact: true }),
      ).toHaveCount(1);

      await expect(page.locator("form")).toHaveCount(1);
      await expect(page.locator('script[src*="kit.com"]')).toHaveCount(0);
      await page.waitForLoadState("networkidle");
      expect(kitRequests).toEqual([]);
    });

    test("envio sob a CSP do build vai ao Kit sem violação [RNF-06]", async ({
      page,
    }) => {
      const headersText = fs.readFileSync(
        path.resolve("dist/_headers"),
        "utf8",
      );
      await serveDocument(page, pathname, policyOf(headersText, pathname));
      await watchCsp(page);
      let body: string | null = null;
      await page.route(`${newsletterAction}`, (route) => {
        body = route.request().postData();
        return route.fulfill({
          contentType: "text/html",
          body: "<!doctype html><title>Kit</title><p>ok</p>",
        });
      });

      const response = await page.goto(pathname);
      expect(response?.status()).toBe(200);
      const form = newsletter(page).locator("form");
      await form
        .getByRole("textbox", { name: "E-mail" })
        .fill("leitor@exemplo.com");
      const violations = await readCspViolations(page);
      expect(violations).toEqual([]);

      await Promise.all([
        page.waitForURL(newsletterAction),
        form.getByRole("button", { name: newsletterButton }).click(),
      ]);
      expect(body).toBe("email_address=leitor%40exemplo.com");
    });

    test("sem rolagem horizontal a 360 px", async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(pathname);
      await expect(newsletter(page)).toBeVisible();
      const overflows = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
      );
      expect(overflows).toBe(false);
    });
  });
}

test("no post, depois do texto e antes dos relacionados e dos comentários [RF-24]", async ({
  page,
}) => {
  await page.goto(fixtureMdx.href);
  const order = await page.evaluate(() => {
    const post = document.querySelector("article:has([data-post-header])");
    const own = document.querySelector("[data-newsletter]");
    const related = document.querySelector("[data-post-related]");
    const comments = document.querySelector("[data-post-comments]");
    if (!post || !own || !related || !comments) return null;
    const follows = (a: Element, b: Element) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    return {
      afterPost: follows(post, own),
      beforeRelated: follows(own, related),
      beforeComments: follows(own, comments),
    };
  });
  expect(order).toEqual({
    afterPost: true,
    beforeRelated: true,
    beforeComments: true,
  });
});

test("na home, depois das faixas, na coluna das listas [RF-24]", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const block = newsletter(page);
  const ranking = page.getByRole("heading", {
    level: 2,
    name: "/ MAIS VOTADOS",
  });
  const recent = page.getByRole("heading", { level: 2, name: "/ RECENTES" });
  const box = await block.boundingBox();
  const rankingBox = await ranking.boundingBox();
  const recentBox = await recent.boundingBox();
  expect(box && rankingBox && recentBox).toBeTruthy();
  if (!box || !rankingBox || !recentBox) return;
  // Abaixo das faixas e alinhado à esquerda da coluna das listas.
  expect(box.y).toBeGreaterThan(rankingBox.y + rankingBox.height);
  expect(Math.abs(box.x - recentBox.x)).toBeLessThanOrEqual(1);
});

test("layout pela largura do bloco: home larga em duas colunas, post em uma [RF-24]", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const [pathname, sideBySide] of [
    ["/", true],
    [fixtureMdx.href, false],
  ] as const) {
    await page.goto(pathname);
    const block = newsletter(page);
    const list = await block.locator("ul").boundingBox();
    const form = await block.locator("form").boundingBox();
    const email = await block.getByRole("textbox").boundingBox();
    const button = await block.getByRole("button").boundingBox();
    expect(list && form && email && button, pathname).toBeTruthy();
    if (!list || !form || !email || !button) continue;
    if (sideBySide) {
      expect(form.x, pathname).toBeGreaterThan(list.x + list.width);
    } else {
      expect(form.y, pathname).toBeGreaterThan(list.y + list.height);
    }
    // Nas duas larguras, o campo e o botão ficam na mesma linha.
    expect(Math.abs(email.y - button.y), pathname).toBeLessThanOrEqual(1);
  }
});
