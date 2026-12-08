import { expect, test, type Page } from "@playwright/test";

import { fixtureMdx } from "./fixtures";
import { GISCUS_STUB_HEIGHT, stubGiscus } from "./giscus";

// Comentários pelo Giscus (RF-19, T-28). O iframe de
// giscus.app é trocado por um stub (`./giscus.ts`): nenhum teste depende da
// rede. O stub manda o resizeHeight e guarda a última mensagem que recebe.

function comments(page: Page) {
  return page.locator("[data-post-comments]");
}

function frame(page: Page) {
  return comments(page).locator("iframe");
}

async function received(page: Page): Promise<unknown> {
  const child = page
    .frames()
    .find((item) => item.url().startsWith("https://giscus.app/"));
  if (!child) return null;
  return child.evaluate(() => {
    const raw = document.body.dataset.received;
    return raw ? (JSON.parse(raw) as unknown) : null;
  });
}

test.describe("comentários [RF-19]", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("**/api/votes", (route) => route.abort());
    await page.setViewportSize({ width: 1280, height: 800 });
  });

  test("seção depois dos relacionados, sem pedido a giscus.app no carregamento", async ({
    page,
  }) => {
    const requests: string[] = [];
    await stubGiscus(page, requests);
    const response = await page.goto(fixtureMdx.href);
    expect(response?.status()).toBe(200);

    const section = comments(page);
    await expect(
      section.getByRole("heading", { level: 2, name: "/ COMENTÁRIOS" }),
    ).toBeAttached();

    await page.waitForLoadState("networkidle");
    await expect(frame(page)).toHaveCount(0);
    expect(requests).toEqual([]);
  });

  test("ao rolar, o iframe nasce com o widget do post e cresce pelo resizeHeight", async ({
    page,
  }) => {
    const requests: string[] = [];
    await stubGiscus(page, requests);
    await page.goto(fixtureMdx.href);
    await comments(page).scrollIntoViewIfNeeded();

    await expect(frame(page)).toHaveCount(1);
    await expect(frame(page)).toHaveAttribute("title", "Comentários");
    const src = new URL((await frame(page).getAttribute("src")) ?? "");
    expect(src.origin).toBe("https://giscus.app");
    expect(src.pathname).toBe("/pt/widget");
    expect(src.searchParams.get("term")).toBe(fixtureMdx.slug);

    await expect
      .poll(() => frame(page).evaluate((element) => element.style.height))
      .toBe(`${GISCUS_STUB_HEIGHT}px`);
    expect(requests).toHaveLength(1);
  });

  test("trocar para a lua manda o tema escuro ao widget", async ({ page }) => {
    await stubGiscus(page);
    await page.goto(fixtureMdx.href);
    await comments(page).scrollIntoViewIfNeeded();
    await expect
      .poll(() => frame(page).evaluate((element) => element.style.height))
      .toBe(`${GISCUS_STUB_HEIGHT}px`);

    await page
      .getByRole("group", { name: "Tema" })
      .getByRole("button", { name: "Escuro" })
      .click();
    await expect
      .poll(() => received(page))
      .toEqual({ giscus: { setConfig: { theme: "noborder_dark" } } });
  });
});

// Em inglês (T-192): o widget de giscus.app/en/widget, com o mesmo termo do
// pt-BR, para os dois idiomas caírem na mesma discussão.
test.describe("comentários em inglês [RF-19]", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("**/api/votes", (route) => route.abort());
    await page.setViewportSize({ width: 1280, height: 800 });
  });

  test("o iframe vem de giscus.app/en/widget, com o slug do post como termo", async ({
    page,
  }) => {
    await stubGiscus(page);
    await page.goto(fixtureMdx.enHref);
    const section = comments(page);
    await expect(
      section.getByRole("heading", { level: 2, name: "/ COMMENTS" }),
    ).toBeAttached();
    await section.scrollIntoViewIfNeeded();

    await expect(frame(page)).toHaveCount(1);
    await expect(frame(page)).toHaveAttribute("title", "Comments");
    const src = new URL((await frame(page).getAttribute("src")) ?? "");
    expect(src.origin).toBe("https://giscus.app");
    expect(src.pathname).toBe("/en/widget");
    expect(src.searchParams.get("term")).toBe(fixtureMdx.slug);
  });
});

test.describe("comentários sem JavaScript [RF-19]", () => {
  test.use({ javaScriptEnabled: false });

  test("aviso com o link das Discussions", async ({ page }) => {
    await page.goto(fixtureMdx.href);
    const section = comments(page);
    await expect(
      section.getByText("Os comentários precisam de JavaScript."),
    ).toBeVisible();
    await expect(
      section.getByRole("link", { name: "GitHub Discussions" }),
    ).toHaveAttribute(
      "href",
      /^https:\/\/github\.com\/Pedroknoll\/blog_pedro-knoll\/discussions\//,
    );
    await expect(frame(page)).toHaveCount(0);
  });
});
