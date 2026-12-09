import type { Page } from "@playwright/test";

import { fixtureMd } from "./fixtures";
import { BILINGUAL, expect, test, type Literals } from "./i18n-test";
import {
  authorGithub,
  authorLinkedin,
  authorYoutube,
  siteTitle,
} from "./site-literals";
import { firstFamily, open, tokenColor, variableFamily } from "./page-helpers";

type Rail = {
  columnWidth: number;
  gap: number;
  contentInset: number;
  listInset: number;
  handTop: number;
  listTop: number;
  greetingTop: number;
  greetingBottom: number;
  greetingHeight: number;
  barTop: number;
  barBottom: number;
  position: string;
  top: string;
  gridBottom: number;
};

async function readRail(page: Page, t: Literals): Promise<Rail> {
  return page.evaluate((alt) => {
    const greeting = document.querySelector("h1")?.parentElement ?? null;
    const column = greeting?.parentElement ?? null;
    const grid = column?.parentElement ?? null;
    const hand = document.querySelector(`img[alt="${alt}"]`);
    const right = column?.nextElementSibling ?? null;
    const band = right?.querySelector("section") ?? null;
    const list = band?.querySelector("h2") ?? null;
    const greetingBox = greeting?.getBoundingClientRect();
    const barBox = band?.getBoundingClientRect();
    const rightBox = right?.getBoundingClientRect();
    const columnStyle = column ? getComputedStyle(column) : null;
    return {
      columnWidth: greetingBox?.width ?? Number.NaN,
      gap: greetingBox && barBox ? barBox.left - greetingBox.right : Number.NaN,
      contentInset:
        (document.querySelector("h1")?.getBoundingClientRect().left ??
          Number.NaN) - (greetingBox?.left ?? Number.NaN),
      listInset:
        (list?.getBoundingClientRect().left ?? Number.NaN) -
        (rightBox?.left ?? Number.NaN),
      handTop: hand?.getBoundingClientRect().top ?? Number.NaN,
      listTop: list?.getBoundingClientRect().top ?? Number.NaN,
      greetingTop: greetingBox?.top ?? Number.NaN,
      greetingBottom: greetingBox?.bottom ?? Number.NaN,
      greetingHeight: greetingBox?.height ?? Number.NaN,
      barTop: barBox?.top ?? Number.NaN,
      barBottom: barBox?.bottom ?? Number.NaN,
      position: columnStyle?.position ?? "",
      top: columnStyle?.top ?? "",
      gridBottom: grid?.getBoundingClientRect().bottom ?? Number.NaN,
    };
  }, t.greeting.photoAlt);
}

async function handBelowHeader(page: Page, t: Literals): Promise<number> {
  return page.evaluate((alt) => {
    const header = document.querySelector("header");
    const hand = document.querySelector(`img[alt="${alt}"]`);
    if (!header || !hand) throw new Error("sem header ou foto");
    return (
      hand.getBoundingClientRect().top - header.getBoundingClientRect().bottom
    );
  }, t.greeting.photoAlt);
}

async function greetingLeft(page: Page): Promise<number> {
  return page.evaluate(() => {
    const greeting = document.querySelector("h1")?.parentElement;
    if (!greeting) throw new Error("sem saudação");
    return greeting.getBoundingClientRect().left;
  });
}

function authorList(page: Page, t: Literals) {
  return page.getByRole("list", { name: t.greeting.links, exact: true });
}

test.describe("lateral da home [RF-01]", BILINGUAL, () => {
  test("H1 links do autor na home", async ({ page, t }) => {
    await open(page, t.paths.home, 1280);
    const authorLinks = authorList(page, t);
    await expect(authorLinks).toHaveCount(1);

    const links = authorLinks.getByRole("link");
    await expect(links.nth(0)).toHaveAccessibleName("GitHub");
    await expect(links.nth(1)).toHaveAccessibleName("LinkedIn");
    await expect(links.nth(2)).toHaveAccessibleName("YouTube");
    await expect(links).toHaveText(["GitHub", "LinkedIn", "YouTube"]);
    const tops = await links.evaluateAll((nodes) =>
      nodes.map((node) => Math.round(node.getBoundingClientRect().top)),
    );
    expect(new Set(tops).size, "os três numa linha").toBe(1);
    await expect(links.nth(0)).toHaveAttribute("href", authorGithub);
    await expect(links.nth(1)).toHaveAttribute("href", authorLinkedin);
    await expect(links.nth(2)).toHaveAttribute("href", authorYoutube);
    await expect(authorLinks.locator('a[href="/rss.xml"]')).toHaveCount(0);

    const mono = await variableFamily(page, "--font-plex-mono");
    const ink = await tokenColor(page, "--color-ink");
    const count = await links.count();
    for (let index = 0; index < count; index += 1) {
      const link = links.nth(index);
      const family = firstFamily(
        await link.evaluate((node) => getComputedStyle(node).fontFamily),
      );
      expect(family).toBe(mono);
      await expect(link).toHaveCSS("font-size", "14px");
      const color = await link.evaluate((node) => getComputedStyle(node).color);
      expect(color).toBe(ink);
      await expect(link).toHaveCSS("text-transform", "none");
      const height = await link.evaluate(
        (node) => node.getBoundingClientRect().height,
      );
      expect(height).toBeGreaterThanOrEqual(44);
      expect(await link.getAttribute("target")).toBeNull();
    }
  });

  test("H3 grade da home", async ({ page, t }) => {
    await open(page, t.paths.home, 1280);
    const at1280 = await readRail(page, t);
    expect.soft(at1280.columnWidth, "1280 coluna").toBeCloseTo(240, 0);
    expect.soft(at1280.gap, "1280 vão").toBeCloseTo(96, 0);
    expect
      .soft(at1280.contentInset, "1280 saudacao encostada")
      .toBeCloseTo(0, 0);
    expect.soft(at1280.listInset, "1280 barra encostada").toBeCloseTo(0, 0);
    expect
      .soft(Math.abs(at1280.handTop - at1280.listTop), "1280 foto")
      .toBeLessThanOrEqual(1);

    await page.setViewportSize({ width: 1024, height: 800 });
    const at1024 = await readRail(page, t);
    expect
      .soft(at1024.columnWidth, "1024 coluna")
      .toBeCloseTo(at1280.columnWidth, 0);
  });

  test("H5 saudação gruda ao rolar", async ({ page, t }) => {
    await open(page, t.paths.home, 1280, 400);
    const before = await readRail(page, t);
    expect.soft(before.position, "position").toBe("sticky");
    expect.soft(before.top, "top").toBe("0px");
    if (before.position !== "sticky" || before.top !== "0px") return;

    const requested = before.greetingTop + 40;
    expect(
      before.gridBottom - before.greetingHeight,
      "a página é curta demais",
    ).toBeGreaterThan(requested);

    const scrollY = await page.evaluate((y) => {
      window.scrollTo(0, y);
      return window.scrollY;
    }, requested);
    expect(scrollY, "a página é curta demais").toBe(requested);

    const after = await readRail(page, t);
    const rise = before.barTop - after.barTop;
    expect({
      saudacao: Math.abs(after.greetingTop) <= 1 ? 0 : after.greetingTop,
      subida: Math.abs(rise - scrollY) <= 1 ? scrollY : rise,
    }).toEqual({ saudacao: 0, subida: scrollY });
  });

  test("H6 abaixo de lg", async ({ page, t }) => {
    for (const width of [1023, 360] as const) {
      await test.step(String(width), async () => {
        await open(page, t.paths.home, width);
        await expect.soft(authorList(page, t), String(width)).toHaveCount(1);

        const rail = await readRail(page, t);
        if (width === 1023) {
          expect(rail.position, String(width)).not.toBe("sticky");
        }
        if (width === 360) {
          expect(rail.greetingBottom <= rail.barTop + 1, String(width)).toBe(
            true,
          );
        }
      });
    }
  });

  test("H11 respiro acima da lateral", async ({ page, t }) => {
    await open(page, t.paths.home, 1023);
    const below = await handBelowHeader(page, t);
    await page.setViewportSize({ width: 1280, height: 800 });
    const above = await handBelowHeader(page, t);
    expect.soft(above - below, "foto").toBeCloseTo(56, 0);
  });

  test("H7 header, footer e lateral do post alinhados à saudação a 1440", async ({
    page,
    t,
    lang,
  }) => {
    await open(page, t.paths.home, 1440);
    const greeting = await greetingLeft(page);
    const edges = {
      header: page
        .getByRole("banner")
        .getByRole("link", { name: siteTitle, exact: true }),
      footer: page.getByRole("contentinfo").locator("p").first(),
    };
    for (const [name, locator] of Object.entries(edges)) {
      await expect(locator, name).toHaveCount(1);
      expect((await locator.boundingBox())?.x, name).toBeCloseTo(greeting, 0);
    }

    await open(page, fixtureMd.text[lang].href, 1440);
    const rail = page.locator("[data-post-rail]");
    await expect(rail).toHaveCount(1);
    expect((await rail.boundingBox())?.x, "lateral").toBeCloseTo(greeting, 0);
  });

  test("H8 header e footer a 16 px no celular", async ({ page, t }) => {
    await open(page, t.paths.home, 360);
    const edges = await page.evaluate(() => {
      const link = document.querySelector("header a");
      const paragraph = document.querySelector("footer p");
      if (!link || !paragraph) throw new Error("sem header ou footer");
      return {
        link: link.getBoundingClientRect().left,
        paragraph: paragraph.getBoundingClientRect().left,
      };
    });
    expect(edges.link).toBeCloseTo(16, 0);
    expect(edges.paragraph).toBeCloseTo(16, 0);
  });
});
