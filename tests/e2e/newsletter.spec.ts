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
  newsletterSuccessIntro,
  newsletterSuccessNote,
  newsletterSuccessSteps,
  newsletterSuccessTitle,
  newsletterTitle,
} from "./site-literals";

// Newsletter no Kit (RF-24, RNF-06, T-116, BRAND §9.14): formulário HTML do
// próprio site, sem o script do Kit, com um só campo. Com JavaScript, o envio
// vai em segundo plano e o card mostra a mensagem do site (T-138); sem ele,
// ou se o pedido falhar, fica o envio normal. Nenhum teste fala com o Kit: o
// envio é atendido por page.route.

const KIT = /^https:\/\/([a-z0-9-]+\.)*(kit|convertkit)\.com\//;
const PAGES = ["/", fixtureMdx.href];

// Respostas medidas na T-138 (POST com Accept: application/json).
const KIT_SUCCESS =
  '{"consent":{"enabled":false},"status":"success","redirect_url":"https://app.kit.com/forms/success?form_id=10260766"}';
const KIT_FAILED =
  '{"consent":{"enabled":false},"status":"failed","errors":{"fields":["email_address"],"messages":["Email address is invalid"]}}';
const KIT_PAGE = "<!doctype html><title>Kit</title><p>ok</p>";

type ShiftWindow = Window & { __layoutShift?: number };

async function serveBuiltCsp(page: Page, pathname: string) {
  const headersText = fs.readFileSync(path.resolve("dist/_headers"), "utf8");
  await serveDocument(page, pathname, policyOf(headersText, pathname));
  await watchCsp(page);
}

// Soma dos deslocamentos que o CLS conta (sem input recente).
async function watchLayoutShift(page: Page) {
  await page.addInitScript(() => {
    const view = window as ShiftWindow;
    view.__layoutShift = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
      })[]) {
        if (!entry.hadRecentInput) {
          view.__layoutShift = (view.__layoutShift ?? 0) + entry.value;
        }
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
}

async function readLayoutShift(page: Page): Promise<number> {
  return page.evaluate(() => (window as ShiftWindow).__layoutShift ?? 0);
}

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

    for (const width of [1280, 360]) {
      test(`com JavaScript, envio em segundo plano e mensagem no card, sem CLS, a ${width} px [RNF-06]`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 800 });
        await serveBuiltCsp(page, pathname);
        await watchLayoutShift(page);
        const kit: { accept?: string; cookie?: string; body: string | null }[] =
          [];
        let documents = 0;
        await page.route(newsletterAction, async (route) => {
          const request = route.request();
          if (request.resourceType() === "document") {
            documents += 1;
            return route.fulfill({ contentType: "text/html", body: KIT_PAGE });
          }
          const headers = await request.allHeaders();
          kit.push({
            accept: headers.accept,
            cookie: headers.cookie,
            body: request.postData(),
          });
          // O atraso põe a troca fora da janela de 500 ms do clique, onde o
          // CLS contaria o deslocamento.
          await new Promise((resolve) => setTimeout(resolve, 1000));
          return route.fulfill({
            status: 200,
            contentType: "application/json; charset=utf-8",
            headers: { "access-control-allow-origin": "*" },
            body: KIT_SUCCESS,
          });
        });

        const response = await page.goto(pathname);
        expect(response?.status()).toBe(200);
        const block = newsletter(page);
        await block.scrollIntoViewIfNeeded();
        const form = block.locator("form");
        await form
          .getByRole("textbox", { name: "E-mail" })
          .fill("leitor@exemplo.com");
        const button = form.getByRole("button", { name: newsletterButton });
        // Conta só o que acontece depois do clique, não o carregamento.
        await page.evaluate(() => {
          (window as ShiftWindow).__layoutShift = 0;
        });
        await button.click();
        await expect(button).toBeDisabled();

        // A mensagem ocupa o card inteiro: o rótulo, o título, a lista e o
        // form saem, e o card fica na cor de sucesso, fora da paleta invertida.
        const success = block.locator("[data-newsletter-success]");
        await expect(success).toBeVisible();
        await expect(success).toBeFocused();
        await expect(
          page.getByRole("region", { name: newsletterSuccessTitle }),
        ).toHaveCount(1);
        await expect(
          success.getByRole("heading", {
            level: 2,
            name: newsletterSuccessTitle,
          }),
        ).toHaveCount(1);
        await expect(success).toContainText("/ NEWSLETTER");
        await expect(success.getByText(newsletterSuccessIntro)).toHaveCount(1);
        // Os passos, sem o 🎁, que é decorativo.
        const steps = success.locator("ol > li");
        await expect(steps).toHaveCount(newsletterSuccessSteps.length);
        const texts = await steps.evaluateAll((items) =>
          items.map((item) => {
            const clone = item.cloneNode(true) as HTMLElement;
            for (const hidden of clone.querySelectorAll(
              '[aria-hidden="true"]',
            )) {
              hidden.remove();
            }
            return (clone.textContent ?? "").replace(/\s+/g, " ").trim();
          }),
        );
        expect(texts).toEqual(newsletterSuccessSteps);
        await expect(steps.nth(2).locator('[aria-hidden="true"]')).toHaveText(
          "🎁",
        );
        await expect(success.getByText(newsletterSuccessNote)).toHaveCount(1);
        await expect(success.locator('svg[aria-hidden="true"]')).toHaveCount(1);
        await expect(block.getByText(newsletterTitle)).toHaveCount(0);
        await expect(block.locator("form, ul")).toHaveCount(0);
        await expect(block).not.toHaveClass(/palette-inverse/);
        const colors = await block.evaluate((element) => {
          const root = getComputedStyle(document.documentElement);
          const probe = document.createElement("span");
          probe.style.color = root.getPropertyValue("--color-success");
          document.body.append(probe);
          const success = getComputedStyle(probe).color;
          probe.remove();
          return { border: getComputedStyle(element).borderTopColor, success };
        });
        expect(colors.border).toBe(colors.success);
        expect(new URL(page.url()).pathname).toBe(pathname);
        expect(documents).toBe(0);
        expect(kit).toEqual([
          {
            accept: "application/json",
            cookie: undefined,
            body: "email_address=leitor%40exemplo.com",
          },
        ]);
        expect(await readCspViolations(page)).toEqual([]);
        expect(await readLayoutShift(page)).toBeLessThan(0.001);
      });
    }

    for (const [name, answer] of [
      ["erro HTTP", { status: 500, body: KIT_SUCCESS }],
      ["status failed", { status: 200, body: KIT_FAILED }],
      ["rede", null],
    ] as const) {
      test(`com JavaScript, falha (${name}) cai no envio normal [RNF-06]`, async ({
        page,
      }) => {
        await serveBuiltCsp(page, pathname);
        let documentBody: string | null = null;
        await page.route(newsletterAction, (route) => {
          const request = route.request();
          if (request.resourceType() === "document") {
            documentBody = request.postData();
            return route.fulfill({ contentType: "text/html", body: KIT_PAGE });
          }
          if (!answer) return route.abort();
          return route.fulfill({
            status: answer.status,
            contentType: "application/json; charset=utf-8",
            headers: { "access-control-allow-origin": "*" },
            body: answer.body,
          });
        });

        await page.goto(pathname);
        const form = newsletter(page).locator("form");
        await form
          .getByRole("textbox", { name: "E-mail" })
          .fill("leitor@exemplo.com");
        await Promise.all([
          page.waitForURL(newsletterAction),
          form.getByRole("button", { name: newsletterButton }).click(),
        ]);
        expect(documentBody).toBe("email_address=leitor%40exemplo.com");
        expect(await readCspViolations(page)).toEqual([]);
      });
    }

    test.describe("sem JavaScript", () => {
      test.use({ javaScriptEnabled: false });

      test("o envio normal vai ao Kit sem violação [RNF-06]", async ({
        page,
      }) => {
        await serveBuiltCsp(page, pathname);
        let body: string | null = null;
        await page.route(newsletterAction, (route) => {
          body = route.request().postData();
          return route.fulfill({ contentType: "text/html", body: KIT_PAGE });
        });

        const response = await page.goto(pathname);
        expect(response?.status()).toBe(200);
        const form = newsletter(page).locator("form");
        await form
          .getByRole("textbox", { name: "E-mail" })
          .fill("leitor@exemplo.com");
        await Promise.all([
          page.waitForURL(newsletterAction),
          form.getByRole("button", { name: newsletterButton }).click(),
        ]);
        expect(body).toBe("email_address=leitor%40exemplo.com");
      });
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
