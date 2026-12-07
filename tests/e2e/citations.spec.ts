import { expect, test, type Locator, type Page } from "@playwright/test";

import { fixtureMd, fixtureMdx } from "./fixtures";
import { box, firstFamily, variableFamily } from "./page-helpers";

const gpt2Title = "openai-community/gpt2";

const gpt2Byline = "OpenAI, 2019. Hugging Face.";

const distillTitle = "Multimodal Neurons in Artificial Neural Networks";

const distillByline =
  "Gabriel Goh, Nick Cammarata, Chelsea Voss, Shan Carter, Michael Petrov, Ludwig Schubert, Alec Radford e Chris Olah, 2021. Distill.";

const astroTitle = "Unified API Reference";

const astroByline = "Astro, 2026. Documentação do Astro.";

function citationsSection(page: Page) {
  return page.locator("section:has(> h2#citacoes)");
}

function citationItems(page: Page) {
  return citationsSection(page).locator("ol > li");
}

function appendixRegion(page: Page) {
  return page.getByRole("region", { name: "Apêndice", exact: true });
}

async function expectCopy(locator: Locator) {
  const count = await locator.count();
  expect(count).toBeGreaterThan(0);
  for (let index = 0; index < count; index += 1) {
    const item = locator.nth(index);
    await expect(item).toHaveCSS("font-size", "15px");
    await expect(item).toHaveCSS("line-height", "24px");
  }
}

async function citationLinks(prose: Locator) {
  const links = prose.locator("a");
  const found: { locator: Locator; n: number }[] = [];
  const count = await links.count();
  for (let index = 0; index < count; index += 1) {
    const locator = links.nth(index);
    const match = /^\[(\d+)\]$/.exec((await locator.textContent()) ?? "");
    if (!match?.[1]) continue;
    found.push({ locator, n: Number(match[1]) });
  }
  return found;
}

async function expectItems(
  page: Page,
  titles: readonly string[],
  bylines: readonly string[],
  keys: readonly string[],
) {
  const items = citationItems(page);
  await expect(items).toHaveCount(titles.length);
  for (let index = 0; index < titles.length; index += 1) {
    const item = items.nth(index);
    await expect(item).toHaveAttribute("id", `cit-${keys[index]}`);
    await expect(item.locator("[data-citation-n]")).toHaveText(
      `[${index + 1}]`,
    );
    await expect(item.locator("a")).toHaveText(titles[index] as string);
    await expect(item.locator("> p")).toHaveText(bylines[index] as string);
  }
}

test.describe("citações e apêndices [RF-04]", () => {
  test("conteúdo de teste na fixture-mdx", async ({ page }) => {
    const response = await page.goto(fixtureMdx.href);
    expect(response?.status()).toBe(200);

    await expect(
      citationsSection(page).getByRole("heading", { level: 3 }),
    ).toHaveText([...fixtureMdx.groups]);
    await expect(citationsSection(page).locator("ol")).toHaveCount(3);
    await expectItems(
      page,
      [gpt2Title, distillTitle, astroTitle],
      [gpt2Byline, distillByline, astroByline],
      fixtureMdx.keys,
    );

    // O gpt2 não tem marcador: os números do texto são 2 e 3.
    const citations = await citationLinks(page.locator("article .prose"));
    expect(citations.map((citation) => citation.n).sort()).toEqual([2, 3]);
    await expect(page.locator("article .prose")).not.toContainText("[@");

    await expect(page.locator("h2#apendice-a")).toHaveAccessibleName(
      fixtureMdx.appendixHeading,
    );
    await expect(page.locator("h2#citacoes")).toHaveAccessibleName("Citações");

    const region = appendixRegion(page);
    await expect(region).toHaveCount(1);
    await expect(region.locator("#citacoes")).toHaveCount(1);
    await expect(region.locator("#apendice-a")).toHaveCount(1);
    await expect(page.locator("article .prose > hr")).toHaveCount(0);
  });

  test("disposição: abaixo do corpo, na coluna do texto", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const response = await page.goto(fixtureMdx.href);
    expect(response?.status()).toBe(200);

    const proseBox = await box(page.locator("article > .prose"));
    const regionBox = await box(appendixRegion(page));
    expect(regionBox.y).toBeGreaterThanOrEqual(proseBox.y + proseBox.height);

    for (const id of ["apendice-a", "citacoes"]) {
      const heading = page.locator(`h2#${id}`);
      const label = heading.locator("[data-appendix-label]");
      await expect(label).toHaveCSS("font-size", "12px");
      await expect(label).toHaveCSS("text-transform", "uppercase");
      await expect(label).toHaveCSS("border-bottom-width", "1px");
      const mono = await variableFamily(page, "--font-plex-mono");
      const family = await label.evaluate(
        (element) => getComputedStyle(element).fontFamily,
      );
      expect(firstFamily(family)).toBe(mono);

      const labelBox = await box(label);
      expect(labelBox.x).toBeCloseTo(proseBox.x, 0);
      expect(labelBox.width).toBeLessThanOrEqual(proseBox.width + 1);
    }

    const items = citationItems(page);
    for (let index = 0; index < (await items.count()); index += 1) {
      const item = items.nth(index);
      await expect(item).toHaveCSS("border-bottom-style", "dashed");
      const numberBox = await box(item.locator("[data-citation-n]"));
      // O [n] começa na borda do texto do post, e o título vem depois dele.
      expect(numberBox.x).toBeCloseTo(proseBox.x, 0);
      const linkBox = await box(item.locator("a"));
      expect(linkBox.x).toBeGreaterThanOrEqual(numberBox.x + numberBox.width);
    }

    await expectCopy(page.locator("section:has(> h2#apendice-a) > div > p"));
    await expectCopy(citationItems(page).locator("> p"));

    // Sem fundo sheet de largura inteira.
    await expect(appendixRegion(page)).toHaveCSS(
      "background-color",
      "rgba(0, 0, 0, 0)",
    );

    // A 360, o [n] não sai da coluna do texto.
    await page.setViewportSize({ width: 360, height: 800 });
    const narrowProse = await box(page.locator("article > .prose"));
    for (let index = 0; index < (await items.count()); index += 1) {
      const numberBox = await box(
        items.nth(index).locator("[data-citation-n]"),
      );
      expect(numberBox.x).toBeGreaterThanOrEqual(narrowProse.x - 1);
    }

    // Abaixo de sm, o rótulo do apêndice não cresce como o rótulo de seção.
    const narrowLabel = page.locator("h2#citacoes [data-appendix-label]");
    await expect(narrowLabel).toHaveCSS("font-size", "12px");
    await expect(narrowLabel).toHaveCSS("border-bottom-width", "1px");
  });
});

test.describe("citações sem JavaScript [RF-04]", () => {
  test.use({ javaScriptEnabled: false });

  test("citação no Markdown da fixture-md", async ({ page }) => {
    const response = await page.goto(fixtureMd.href);
    expect(response?.status(), fixtureMd.href).toBe(200);

    await expect(
      citationsSection(page).getByRole("heading", { level: 3 }),
    ).toHaveText([...fixtureMd.groups]);
    await expectItems(
      page,
      fixtureMd.citationTitles,
      fixtureMd.authorLines,
      fixtureMd.keys,
    );
    await expect(page.locator("h2#apendice-a")).toHaveAccessibleName(
      fixtureMd.appendixHeading,
    );

    const region = appendixRegion(page);
    await expect(region).toHaveCount(1);
    await expect(region.locator("#citacoes")).toHaveCount(1);
    await expect(region.locator("#apendice-a")).toHaveCount(1);
    await expect(page.locator("article .prose > hr")).toHaveCount(0);
    await expect(page.locator("article .prose")).not.toContainText("[@");

    const citations = await citationLinks(page.locator("article .prose"));
    const first = citations.find((citation) => citation.n === 1);
    expect(first, fixtureMd.href).toBeDefined();
    if (!first) return;

    const target = `#cit-${fixtureMd.keys[0]}`;
    await expect(first.locator).toHaveAccessibleName("Citação 1");
    await expect(first.locator).toHaveAttribute("href", target);
    await first.locator.click();
    await expect(page).toHaveURL(new RegExp(`${target}$`));
    await expect(page.locator(target)).toBeInViewport();
  });
});
