import { expect, test, type Page } from "@playwright/test";

import { readCspViolations, watchCsp } from "../e2e/csp";
import { fixtureMdx } from "../e2e/fixtures";

// Abre a página, abre a busca pelo botão do banner e devolve o diálogo; os
// erros de console e de página vão para `errors`.
async function openSearch(
  page: Page,
  path: string,
  buttonName: RegExp,
  errors: string[],
) {
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => {
    errors.push(error.message);
  });
  await watchCsp(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  const response = await page.goto(path);
  expect(response?.status()).toBe(200);

  await page
    .getByRole("banner")
    .getByRole("button", { name: buttonName, exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator('input[type="search"]')).toBeFocused();
  return dialog;
}

async function resultHrefs(page: Page): Promise<string[]> {
  return page
    .locator("pagefind-results a[href]")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
}

test.describe("busca na CSP [RF-15, RNF-07]", () => {
  test("abrir e buscar na home não viola a CSP nem gera erro", async ({
    page,
  }) => {
    test.setTimeout(30_000);
    const errors: string[] = [];
    const dialog = await openSearch(page, "/", /^Buscar (⌘K|Ctrl K)$/, errors);
    const input = dialog.locator('input[type="search"]');
    await input.fill("teste");
    await expect(page.locator("pagefind-summary")).toHaveText(/resultado/, {
      timeout: 15_000,
    });

    // O termo está nos dois idiomas da fixture: aqui só acha o pt-BR.
    await input.fill(fixtureMdx.bothLanguagesTerm);
    await expect(dialog.locator(`a[href="${fixtureMdx.href}"]`)).toHaveCount(
      1,
      { timeout: 15_000 },
    );
    const hrefs = await resultHrefs(page);
    expect(hrefs.filter((href) => href.startsWith("/en/"))).toEqual([]);

    expect(await readCspViolations(page)).toEqual([]);
    expect(errors).toEqual([]);
  });

  test("a busca do /en/ só acha inglês, com o diálogo em inglês", async ({
    page,
  }) => {
    test.setTimeout(30_000);
    const errors: string[] = [];
    const dialog = await openSearch(
      page,
      "/en/",
      /^Search (⌘K|Ctrl K)$/,
      errors,
    );
    const input = dialog.locator('input[type="search"]');
    await expect(input).toHaveAttribute("placeholder", "Search");

    await input.fill(fixtureMdx.bothLanguagesTerm);
    // O "results for" do inglês, e não o "resultado(s) encontrado(s) para".
    await expect(page.locator("pagefind-summary")).toHaveText(
      new RegExp(`^\\d+ results? for ${fixtureMdx.bothLanguagesTerm}$`),
      { timeout: 15_000 },
    );
    await expect(dialog.locator(`a[href="${fixtureMdx.enHref}"]`)).toHaveCount(
      1,
      { timeout: 15_000 },
    );
    const hrefs = await resultHrefs(page);
    expect(hrefs.length).toBeGreaterThan(0);
    expect(hrefs.filter((href) => !href.startsWith("/en/blog/"))).toEqual([]);

    expect(await readCspViolations(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
});
