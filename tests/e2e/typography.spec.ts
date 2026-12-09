import { expect, test, type Page } from "@playwright/test";

import { fixtureMd, fixtureMdx, fixtureTag } from "./fixtures";
import { literals } from "./literals";
import { firstFamily, variableFamily } from "./page-helpers";

type HeadingSample = {
  text: string;
  fontSize: string;
  lineHeight: string;
  fontFamily: string;
  fontWeight: string;
  fontStyle: string;
  textWrapStyle: string;
};

async function headingSample(page: Page): Promise<HeadingSample | null> {
  return page.locator("h1").evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      text: (element.textContent ?? "").replace(/\s+/g, " ").trim(),
      fontSize: style.fontSize,
      lineHeight: style.lineHeight,
      fontFamily: style.fontFamily,
      fontWeight: style.fontWeight,
      fontStyle: style.fontStyle,
      textWrapStyle: style.textWrapStyle,
    };
  });
}

function expectHeading(
  sample: HeadingSample | null,
  where: string,
  size: string,
  family: string,
  floor?: number,
) {
  expect(sample, where).not.toBeNull();
  if (!sample) return;
  expect(sample.fontSize, where).toBe(size);
  if (floor !== undefined) {
    expect(Number.parseFloat(sample.fontSize), where).toBeGreaterThanOrEqual(
      floor,
    );
  }
  expect(firstFamily(sample.fontFamily), where).toBe(family);
  expect(sample.fontWeight, where).toBe("600");
  expect(sample.fontStyle, where).toBe("normal");
  expect(sample.textWrapStyle, where).toBe("balance");
}

test.describe("escala tipográfica [RNF-01]", () => {
  // O h1 do post, da tag e do 404 em cada degrau da escala; a 360, com o
  // piso de 28 px.
  test("T1 h1", async ({ page }) => {
    const missing = "/blog/nao-existe/";
    const tag = `/tags/${fixtureTag}/`;
    const post = fixtureMd.href;
    const cases = [
      { width: 1280, path: post, size: "56px" },
      // O h1 das listas é menor de sm em diante (RF-02, T-176).
      { width: 1280, path: tag, size: "40px" },
      { width: 1280, path: missing, size: "44px" },
      { width: 800, path: post, size: "44px" },
      { width: 360, path: post, size: "36px", floor: 28 },
      { width: 360, path: tag, size: "36px", floor: 28 },
      { width: 360, path: missing, size: "36px", floor: 28 },
    ];
    await page.goto(post);
    const display = await variableFamily(page, "--font-plex-condensed");

    for (const { width, path, size, floor } of cases) {
      await test.step(`${path} a ${width}`, async () => {
        await page.setViewportSize({ width, height: 800 });
        const response = await page.goto(path);
        expect(response?.status(), path).toBe(path === missing ? 404 : 200);
        const sample = await headingSample(page);
        expectHeading(sample, path, size, display, floor);
        if (path === missing)
          expect(sample?.text).toBe(literals["pt-BR"].notFound.heading);
        if (width === 1280 && path === post) {
          const lineHeight = Number.parseFloat(sample?.lineHeight ?? "");
          expect(Math.abs(lineHeight - 57.12), path).toBeLessThanOrEqual(0.5);
        }
      });
    }
  });

  test("T3 prosa", async ({ page }) => {
    const posts = [fixtureMd, fixtureMdx];
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(fixtureMd.href);
    const display = await variableFamily(page, "--font-plex-condensed");
    const sans = await variableFamily(page, "--font-plex-sans");
    const measuredCounts = new Map<string, { h2: number; h3: number }>();

    for (const post of posts) {
      const response = await page.goto(post.href);
      expect(response?.status(), post.href).toBe(200);
      await page.evaluate(() => document.fonts.ready);

      const measured = await page.locator(".prose").evaluate((prose) => {
        const style = getComputedStyle(prose);
        const paragraph = prose.querySelector("p");
        const paragraphStyle = paragraph ? getComputedStyle(paragraph) : null;
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        let zero = 0;
        if (context) {
          context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
          zero = context.measureText("0").width;
        }
        const maxWidth = Number.parseFloat(style.maxWidth);
        const headings = [...prose.querySelectorAll("h2, h3")].map((node) => {
          const headingStyle = getComputedStyle(node);
          return {
            tag: node.tagName,
            fontSize: headingStyle.fontSize,
            fontFamily: headingStyle.fontFamily,
            fontWeight: headingStyle.fontWeight,
            fontStyle: headingStyle.fontStyle,
            textWrapStyle: headingStyle.textWrapStyle,
          };
        });
        return {
          fontSize: style.fontSize,
          lineHeight: Number.parseFloat(style.lineHeight),
          paragraphFontSize: paragraphStyle?.fontSize ?? "",
          paragraphLineHeight: paragraphStyle
            ? Number.parseFloat(paragraphStyle.lineHeight)
            : Number.NaN,
          column: zero > 0 ? maxWidth / zero : Number.NaN,
          headings,
        };
      });

      const where = post.href;
      expect(measured.fontSize, where).toBe("18px");
      expect(Math.abs(measured.lineHeight - 29.7), where).toBeLessThanOrEqual(
        0.5,
      );
      expect(measured.paragraphFontSize, where).toBe("18px");
      expect(
        Math.abs(measured.paragraphLineHeight - 29.7),
        where,
      ).toBeLessThanOrEqual(0.5);
      expect(measured.column, where).toBeGreaterThanOrEqual(60);
      expect(measured.column, where).toBeLessThanOrEqual(70);

      const h2 = measured.headings.filter((heading) => heading.tag === "H2");
      for (const heading of h2) {
        expect(heading.fontSize, where).toBe("30px");
        expect(firstFamily(heading.fontFamily), where).toBe(display);
        expect(heading.fontWeight, where).toBe("600");
        expect(heading.fontStyle, where).toBe("normal");
        expect(heading.textWrapStyle, where).toBe("balance");
      }

      const h3 = measured.headings.filter((heading) => heading.tag === "H3");
      for (const heading of h3) {
        expect(heading.fontSize, where).toBe("22px");
        expect(firstFamily(heading.fontFamily), where).toBe(sans);
        expect(heading.fontWeight, where).toBe("600");
        expect(heading.textWrapStyle, where).toBe("balance");
      }

      measuredCounts.set(where, { h2: h2.length, h3: h3.length });
    }

    const md = measuredCounts.get(fixtureMd.href);
    expect(md, fixtureMd.href).toBeDefined();
    expect(md?.h2, fixtureMd.href).toBeGreaterThanOrEqual(1);
    expect(md?.h3, fixtureMd.href).toBeGreaterThanOrEqual(1);

    const mdx = measuredCounts.get(fixtureMdx.href);
    expect(mdx, fixtureMdx.href).toBeDefined();
    expect(mdx?.h2, fixtureMdx.href).toBeGreaterThanOrEqual(1);
  });
});
