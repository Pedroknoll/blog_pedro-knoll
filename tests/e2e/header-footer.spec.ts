import type { Locator, Page } from "@playwright/test";

import { BILINGUAL, expect, test, type Literals } from "./i18n-test";

import {
  authorGithub,
  authorLinkedin,
  authorName,
  authorYoutube,
  siteTitle,
} from "./site-literals";
import { firstFamily, open, tokenColor, variableFamily } from "./page-helpers";

function principal(page: Page, t: Literals) {
  return page
    .getByRole("banner")
    .getByRole("navigation", { name: t.nav.label, exact: true });
}

function themeGroup(page: Page, t: Literals) {
  return page
    .getByRole("banner")
    .getByRole("group", { name: t.theme.label, exact: true });
}

function signature(page: Page) {
  return page.getByRole("banner").getByRole("link", {
    name: siteTitle,
    exact: true,
  });
}

async function expectLinkStyle(link: Locator, mono: string, muted: string) {
  const family = firstFamily(
    await link.evaluate((node) => getComputedStyle(node).fontFamily),
  );
  expect(family).toBe(mono);
  await expect(link).toHaveCSS("font-size", "12px");
  await expect(link).toHaveCSS("text-transform", "uppercase");
  await expect(link).toHaveCSS("letter-spacing", "1.44px");
  const color = await link.evaluate((node) => getComputedStyle(node).color);
  expect(color).toBe(muted);
  const height = await link.evaluate(
    (node) => node.getBoundingClientRect().height,
  );
  expect(height).toBeGreaterThanOrEqual(44);
}

async function gapBetween(links: Locator): Promise<number> {
  const boxes = await links.evaluateAll((nodes) =>
    nodes.map((node) => {
      const box = node.getBoundingClientRect();
      return { left: box.left, right: box.right };
    }),
  );
  expect(boxes.length).toBeGreaterThan(1);
  return boxes[1].left - boxes[0].right;
}

function searchButton(page: Page, t: Literals) {
  return page
    .getByRole("banner")
    .getByRole("button", { name: t.search.buttonStart });
}

// O filete entre a busca e o tema é decorativo (aria-hidden): não tem papel.
function divider(page: Page) {
  return page.getByRole("banner").locator("[data-header-divider]");
}

// O seletor de idioma fecha a linha, depois do tema, com um filete igual
// (SPEC §3, Elementos comuns; T-189).
function languageSwitch(page: Page) {
  return page.getByRole("banner").locator("[data-language-switch]");
}

function languageDivider(page: Page) {
  return page.getByRole("banner").locator("[data-language-divider]");
}

async function box(node: Locator, label: string) {
  const found = await node.boundingBox();
  if (!found) throw new Error(`sem caixa: ${label}`);
  return found;
}

async function contentRight(node: Locator): Promise<number> {
  return node.evaluate((element) => {
    const container = element.parentElement;
    if (!container) throw new Error("sem contêiner");
    const box = container.getBoundingClientRect();
    const pad = Number.parseFloat(getComputedStyle(container).paddingRight);
    return box.right - pad;
  });
}

test.describe("header e footer", BILINGUAL, () => {
  test("HF1 nav Principal", async ({ page, t }) => {
    await open(page, t.paths.home, 1280);
    const nav = principal(page, t);
    await expect(nav).toHaveCount(1);
    const links = nav.getByRole("link");
    await expect(links).toHaveText(t.nav.items);
    await expect(links.nth(0)).toHaveAttribute("href", t.paths.startHere);
    await expect(links.nth(1)).toHaveAttribute("href", t.paths.articles);
    await expect(links.nth(2)).toHaveAttribute("href", t.paths.prototypes);
  });

  test("HF2 página atual", async ({ page, t }) => {
    const ink = { current: "" };

    async function expectCurrent(path: string, current: string | null) {
      await open(page, path, 1280);
      if (!ink.current) ink.current = await tokenColor(page, "--color-ink");
      const links = principal(page, t).getByRole("link");
      const count = await links.count();
      expect(count).toBeGreaterThan(0);
      let marked = 0;
      for (let index = 0; index < count; index += 1) {
        const link = links.nth(index);
        const name = (await link.textContent())?.replace(/\s+/g, " ").trim();
        const onPage = current !== null && name === current;
        if (onPage) {
          marked += 1;
          await expect(link).toHaveAttribute("aria-current", "page");
          const color = await link.evaluate(
            (node) => getComputedStyle(node).color,
          );
          expect(color).toBe(ink.current);
          await expect(link).toHaveCSS("text-decoration-line", "underline");
          await expect(link).toHaveCSS("text-decoration-thickness", "2px");
        } else {
          expect(await link.getAttribute("aria-current")).toBeNull();
          await expect(link).toHaveCSS("text-decoration-line", "none");
        }
      }
      expect(marked).toBe(current === null ? 0 : 1);
    }

    const [startHere, articles, prototypes] = t.nav.items;
    await expectCurrent(t.paths.startHere, startHere ?? "");
    await expectCurrent(t.paths.articles, articles ?? "");
    await expectCurrent(t.paths.prototypes, prototypes ?? "");
    await expectCurrent(t.paths.home, null);
  });

  test("HF3 estilo dos links", async ({ page, t }) => {
    await open(page, t.paths.home, 1280);
    const mono = await variableFamily(page, "--font-plex-mono");
    const muted = await tokenColor(page, "--color-muted");
    const links = principal(page, t).getByRole("link");
    const count = await links.count();
    expect(count).toBe(3);
    for (let index = 0; index < count; index += 1) {
      await expectLinkStyle(links.nth(index), mono, muted);
    }
    expect(await gapBetween(links)).toBeCloseTo(24, 0);
  });

  test("HF4 uma linha a partir de md", async ({ page, t }) => {
    for (const width of [768, 1280]) {
      await open(page, t.paths.home, width);
      const mark = await signature(page).boundingBox();
      const link = await principal(page, t)
        .getByRole("link")
        .first()
        .boundingBox();
      const nav = await principal(page, t).boundingBox();
      expect(mark, String(width)).not.toBeNull();
      expect(link, String(width)).not.toBeNull();
      expect(nav, String(width)).not.toBeNull();
      if (!mark || !link || !nav) return;
      const markCenter = mark.y + mark.height / 2;
      const linkCenter = link.y + link.height / 2;
      expect(Math.abs(linkCenter - markCenter), String(width)).toBeLessThan(1);
      const right = await contentRight(principal(page, t));
      const search = await page
        .getByRole("banner")
        .getByRole("button", { name: t.search.buttonStart })
        .boundingBox();
      // O tema vem depois da busca, e o seletor de idioma fecha a linha
      // (SPEC §3, Elementos comuns; T-24 e T-189).
      const theme = await themeGroup(page, t).boundingBox();
      const language = await languageSwitch(page).boundingBox();
      expect(search, String(width)).not.toBeNull();
      expect(theme, String(width)).not.toBeNull();
      expect(language, String(width)).not.toBeNull();
      if (!search || !theme || !language) return;
      expect(language.x + language.width, String(width)).toBeCloseTo(right, 0);
      expect(theme.x + theme.width, String(width)).toBeLessThanOrEqual(
        language.x,
      );
      expect(search.x + search.width, String(width)).toBeLessThanOrEqual(
        theme.x,
      );
      const themeCenter = theme.y + theme.height / 2;
      expect(Math.abs(themeCenter - markCenter), String(width)).toBeLessThan(1);
      const languageCenter = language.y + language.height / 2;
      expect(Math.abs(languageCenter - markCenter), String(width)).toBeLessThan(
        1,
      );
    }
  });

  test("HF5 duas linhas abaixo de md", async ({ page, t }) => {
    for (const width of [360, 767]) {
      await open(page, t.paths.home, width);
      const mark = await signature(page).boundingBox();
      const nav = principal(page, t);
      const navBox = await nav.boundingBox();
      expect(mark, String(width)).not.toBeNull();
      expect(navBox, String(width)).not.toBeNull();
      if (!mark || !navBox) return;
      expect(navBox.y, String(width)).toBeGreaterThanOrEqual(
        mark.y + mark.height - 1,
      );
      // T-24 e T-189: a busca, o tema e o idioma ficam na linha de cima,
      // com a assinatura.
      const theme = await themeGroup(page, t).boundingBox();
      const language = await languageSwitch(page).boundingBox();
      expect(theme, String(width)).not.toBeNull();
      expect(language, String(width)).not.toBeNull();
      if (!theme || !language) return;
      expect(theme.y + theme.height, String(width)).toBeLessThanOrEqual(
        navBox.y + 1,
      );
      expect(language.y + language.height, String(width)).toBeLessThanOrEqual(
        navBox.y + 1,
      );
      expect(language.x + language.width, String(width)).toBeLessThanOrEqual(
        width,
      );
      await expect(nav).toHaveCSS("overflow-x", "auto");
      await expect(nav).toHaveCSS("border-top-width", "1px");
      const line = await tokenColor(page, "--color-line");
      const border = await nav.evaluate(
        (node) => getComputedStyle(node).borderTopColor,
      );
      expect(border, String(width)).toBe(line);
    }
  });

  test("HF7 busca separada dos links e do tema", async ({ page, t }) => {
    await open(page, t.paths.home, 1280);
    const lastLink = await box(
      principal(page, t).getByRole("link").last(),
      "link",
    );
    const lens = await box(searchButton(page, t).locator("svg"), "lupa");
    expect(lens.x - (lastLink.x + lastLink.width)).toBeCloseTo(24, 0);
    for (const width of [1280, 360]) {
      await open(page, t.paths.home, width);
      const rule = divider(page);
      await expect(rule, String(width)).toBeVisible();
      await expect(rule, String(width)).toHaveAttribute("aria-hidden", "true");
      const line = await tokenColor(page, "--color-line");
      const color = await rule.evaluate(
        (node) => getComputedStyle(node).backgroundColor,
      );
      expect(color, String(width)).toBe(line);
      const ruleBox = await box(rule, "filete");
      expect(ruleBox.width, String(width)).toBeCloseTo(1, 0);
      expect(ruleBox.height, String(width)).toBeCloseTo(16, 0);
      const shortcut = await box(
        searchButton(page, t).locator("[data-search-shortcut]"),
        "atalho",
      );
      const theme = await box(themeGroup(page, t), "tema");
      const before = ruleBox.x - (shortcut.x + shortcut.width);
      const after = theme.x - (ruleBox.x + ruleBox.width);
      expect(before, String(width)).toBeCloseTo(12, 0);
      expect(after, String(width)).toBeCloseTo(12, 0);
      const ruleCenter = ruleBox.y + ruleBox.height / 2;
      const themeCenter = theme.y + theme.height / 2;
      expect(Math.abs(ruleCenter - themeCenter), String(width)).toBeLessThan(1);
    }
  });

  test("HF9 seletor de idioma depois do tema", async ({ page, t }) => {
    for (const width of [1280, 360]) {
      await open(page, t.paths.home, width);
      const mono = await variableFamily(page, "--font-plex-mono");
      const muted = await tokenColor(page, "--color-muted");
      const link = languageSwitch(page);
      await expect(link, String(width)).toHaveText(t.switcher.text);
      await expectLinkStyle(link, mono, muted);
      const rule = languageDivider(page);
      await expect(rule, String(width)).toBeVisible();
      await expect(rule, String(width)).toHaveAttribute("aria-hidden", "true");
      const line = await tokenColor(page, "--color-line");
      const color = await rule.evaluate(
        (node) => getComputedStyle(node).backgroundColor,
      );
      expect(color, String(width)).toBe(line);
      const ruleBox = await box(rule, "filete do idioma");
      expect(ruleBox.width, String(width)).toBeCloseTo(1, 0);
      expect(ruleBox.height, String(width)).toBeCloseTo(16, 0);
      const theme = await box(themeGroup(page, t), "tema");
      // A 0,75rem do controle e do texto do link (SPEC §3).
      const text = await link.evaluate((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getBoundingClientRect().x;
      });
      const before = ruleBox.x - (theme.x + theme.width);
      const after = text - (ruleBox.x + ruleBox.width);
      expect(before, String(width)).toBeCloseTo(12, 0);
      expect(after, String(width)).toBeCloseTo(12, 0);
    }
  });

  test("HF6 rodapé", async ({ page, t }) => {
    const year = new Date().getFullYear();
    await open(page, t.paths.home, 1280);
    const footer = page.getByRole("contentinfo");
    await expect(footer).toHaveCount(1);
    await expect(footer).toHaveCSS("padding-top", "24px");
    await expect(footer).toHaveCSS("padding-bottom", "24px");
    await expect(footer).toHaveCSS("border-top-width", "1px");
    const line = await tokenColor(page, "--color-line");
    const border = await footer.evaluate(
      (node) => getComputedStyle(node).borderTopColor,
    );
    expect(border).toBe(line);

    const name = footer.locator("p");
    await expect(name).toHaveCount(1);
    await expect(name).toHaveText(`${authorName} · ${year}`);
    const mono = await variableFamily(page, "--font-plex-mono");
    const muted = await tokenColor(page, "--color-muted");
    const nameFamily = firstFamily(
      await name.evaluate((node) => getComputedStyle(node).fontFamily),
    );
    expect(nameFamily).toBe(mono);
    await expect(name).toHaveCSS("font-size", "12px");
    await expect(name).toHaveCSS("text-transform", "uppercase");
    const nameColor = await name.evaluate(
      (node) => getComputedStyle(node).color,
    );
    expect(nameColor).toBe(muted);

    const links = footer.getByRole("list").getByRole("link");
    await expect(links).toHaveText(["RSS", "GitHub", "LinkedIn", "YouTube"]);
    await expect(links.nth(0)).toHaveAttribute("href", t.paths.rss);
    await expect(links.nth(1)).toHaveAttribute("href", authorGithub);
    await expect(links.nth(2)).toHaveAttribute("href", authorLinkedin);
    await expect(links.nth(3)).toHaveAttribute("href", authorYoutube);
    const count = await links.count();
    for (let index = 0; index < count; index += 1) {
      await expectLinkStyle(links.nth(index), mono, muted);
    }
    expect(await gapBetween(links)).toBeCloseTo(20, 0);

    const nameBox = await name.boundingBox();
    const listBox = await footer.getByRole("list").boundingBox();
    expect(nameBox).not.toBeNull();
    expect(listBox).not.toBeNull();
    if (!nameBox || !listBox) return;
    const nameCenter = nameBox.y + nameBox.height / 2;
    const listCenter = listBox.y + listBox.height / 2;
    expect(Math.abs(listCenter - nameCenter)).toBeLessThan(1);
    expect(listBox.x).toBeGreaterThan(nameBox.x + nameBox.width);
    const right = await contentRight(footer.locator("p"));
    expect(listBox.x + listBox.width).toBeCloseTo(right, 0);

    await open(page, t.paths.home, 360);
    const narrowName = await page
      .getByRole("contentinfo")
      .locator("p")
      .boundingBox();
    const narrowList = await page
      .getByRole("contentinfo")
      .getByRole("list")
      .boundingBox();
    expect(narrowName).not.toBeNull();
    expect(narrowList).not.toBeNull();
    if (!narrowName || !narrowList) return;
    expect(narrowList.y).toBeGreaterThanOrEqual(
      narrowName.y + narrowName.height - 1,
    );
  });

  test("HF10 o RSS do rodapé leva ao feed do idioma [RF-10]", async ({
    page,
    t,
  }) => {
    for (const [path, feed] of [[t.paths.home, t.paths.rss]]) {
      await open(page, path, 1280);
      await expect(
        page
          .getByRole("contentinfo")
          .getByRole("link", { name: "RSS", exact: true }),
        path,
      ).toHaveAttribute("href", feed);
    }
  });
});

test.describe("header sem JavaScript", BILINGUAL, () => {
  test.use({ javaScriptEnabled: false });

  test("HF8 o filete some com a busca e o tema", async ({ page, t }) => {
    await open(page, t.paths.home, 1280);
    await expect(searchButton(page, t)).toBeHidden();
    await expect(divider(page)).toHaveCSS("visibility", "hidden");
    // O seletor de idioma não usa JavaScript, e o filete dele fica.
    await expect(languageSwitch(page)).toBeVisible();
    await expect(languageDivider(page)).toBeVisible();
  });
});
