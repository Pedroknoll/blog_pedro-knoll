import { fixtureMdx } from "./fixtures";
import { BILINGUAL, expect, test, type Literals } from "./i18n-test";
import { figureNames, figureWidth } from "./site-literals";
import { box, expectAspect, expectLabelScale, open } from "./page-helpers";

// As duas figuras com moldura, com o nome (`data-viz`) de cada uma.
function framed(t: Literals) {
  return [
    { ...t.figures.matrixVector, name: figureNames.matrixVector },
    { ...t.figures.tensor, name: figureNames.tensor },
  ];
}

test.describe("figuras com moldura sem JavaScript", BILINGUAL, () => {
  test.use({ javaScriptEnabled: false });

  test("moldura com legenda e dados [RF-09, RNF-04]", async ({
    page,
    t,
    lang,
  }) => {
    const figures = framed(t);
    const vizDataLabel = t.figure.data;
    await open(page, fixtureMdx.text[lang].href);

    const first = page.getByRole("img", {
      name: t.figures.matrixVector.summary,
      exact: true,
    });
    await expect(first).toHaveCount(1);

    for (const figure of figures) {
      const img = page.getByRole("img", {
        name: figure.summary,
        exact: true,
      });
      await expect(img).toHaveCount(1);
      expect(
        await img.evaluate(
          (element) => element.closest("astro-island") !== null,
        ),
      ).toBe(false);
      expect(
        await img.evaluate((element) => element.firstElementChild?.localName),
      ).toBe("title");
      await expect(img.locator("title")).toHaveText(figure.title);
      await expect(img).toHaveAttribute("data-viz", figure.name);
      await expect(img.locator("[data-grid]")).toHaveCount(1);
      expect(
        await img.locator("[data-dimension]").count(),
      ).toBeGreaterThanOrEqual(1);
      await expect(img.locator('[class*="-accent"]')).toHaveCount(0);
      await expect(img.locator('[class~="fill-highlight"]')).toHaveCount(1);
    }

    const captions = page.locator("figure:has(svg[data-viz]) > figcaption");
    await expect(captions).toHaveCount(4);
    await expect(captions.nth(0).locator("span")).toHaveText(t.figure.label(1));
    await expect(captions.nth(1).locator("span")).toHaveText(t.figure.label(2));
    for (const [index, figure] of figures.entries()) {
      const text = (await captions.nth(index).textContent()) ?? "";
      expect(text).toContain(figure.caption);
      expect(text).not.toContain(vizDataLabel);
    }

    const details = page.locator("figure:has(svg[data-viz]) + details");
    await expect(details).toHaveCount(4);
    for (const [index, figure] of figures.entries()) {
      const item = details.nth(index);
      await expect(item).not.toHaveAttribute("open");
      await expect(item.locator("summary")).toHaveText(vizDataLabel);
      await expect(item.locator("table th")).toHaveText([...figure.columns]);
      await expect(item.locator("table td")).toHaveText(figure.rows.flat());
    }
  });

  test("proporção e rótulo a 1280 e 360 [RF-09, RNF-02]", async ({
    page,
    t,
    lang,
  }) => {
    const figures = framed(t);
    await page.setViewportSize({ width: 1280, height: 800 });
    await open(page, fixtureMdx.text[lang].href);

    const first = page.getByRole("img", {
      name: t.figures.matrixVector.summary,
      exact: true,
    });
    await expect(first).toHaveCount(1);

    const imgs = figures.map((figure) =>
      page.getByRole("img", { name: figure.summary, exact: true }),
    );
    for (const img of imgs) {
      await expect(img).toHaveCount(1);
      const rendered = await box(img);
      expect(Math.abs(rendered.width - figureWidth)).toBeLessThanOrEqual(1);
    }

    // A 360, as quatro figuras da fixture: as duas estáticas e as duas
    // exploráveis.
    await page.setViewportSize({ width: 360, height: 800 });
    for (const figure of [...figures, t.figures.step, t.figures.heat]) {
      await test.step(figure.summary, async () => {
        const img = page.getByRole("img", {
          name: figure.summary,
          exact: true,
        });
        await expect(img).toHaveCount(1);
        await expectAspect(img);
        await expectLabelScale(img);
      });
    }

    const summaries = page.locator("figure + details > summary");
    await expect(summaries).toHaveCount(4);
    await expect(summaries.nth(0)).toHaveText(t.figure.data);
    for (const index of [0, 1]) {
      const summary = await box(summaries.nth(index));
      expect(summary.height).toBeGreaterThanOrEqual(24);
    }
    await expect(
      page.locator("figure:has(svg[data-viz]) > figcaption span").nth(0),
    ).toHaveText(t.figure.label(1));
  });
});
