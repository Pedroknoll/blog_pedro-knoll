import type { Locator, Page } from "@playwright/test";

import { fixtureMdx } from "./fixtures";
import { BILINGUAL, expect, test, type Literals } from "./i18n-test";
import { box, expectAspect, open } from "./page-helpers";
import { figureNames, heatSize, stepSize } from "./site-literals";

type Framed = {
  name: string;
  title: string;
  summary: string;
  caption: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
};

// As duas figuras exploráveis da fixture-mdx no idioma da página: a de
// passos, com a tabela e o texto ao vivo de cada passo, e o mapa de calor.
function explorables(t: Literals) {
  const { labels, live } = t.figures.step;
  const step = {
    ...t.figures.step,
    ...stepSize,
    name: figureNames.step,
    rows: labels.map((label, index) => [String(index + 1), label]),
    live: labels.map((label, index) => live(index + 1, labels.length, label)),
  };
  const heat = { ...t.figures.heat, ...heatSize, name: figureNames.heat };
  return { step, heat };
}

type Step = ReturnType<typeof explorables>["step"];

function imgNamed(page: Page, summary: string) {
  return page.getByRole("img", { name: summary, exact: true });
}

function islandWith(page: Page, summary: string) {
  return page.locator("astro-island").filter({
    has: imgNamed(page, summary),
  });
}

function stepLive(step: Step, index: number): string {
  const text = step.live[index];
  if (text === undefined) throw new Error(`sem texto do passo ${index}`);
  return text;
}

async function expectIslandFigure(
  page: Page,
  t: Literals,
  spec: Framed,
  number: number,
  kind: "cells" | "intensity",
) {
  const vizDataLabel = t.figure.data;
  const numberLabel = t.figure.label(number);
  const img = imgNamed(page, spec.summary);
  await expect(img).toHaveCount(1);
  expect(
    await img.evaluate((element) => {
      const island = element.closest("astro-island");
      const figure = element.closest("figure");
      return island !== null && figure !== null && figure.contains(island);
    }),
  ).toBe(true);
  expect(
    await img.evaluate((element) => element.firstElementChild?.localName),
  ).toBe("title");
  await expect(img.locator("title")).toHaveText(spec.title);
  await expect(img).toHaveAttribute("aria-label", spec.summary);
  await expect(img).toHaveAttribute("data-viz", spec.name);

  const figure = page.locator("figure").filter({ has: img });
  await expect(figure).toHaveCount(1);
  expect(
    await figure.evaluate((element) => element.lastElementChild?.localName),
  ).toBe("figcaption");
  await expect(figure.locator("figcaption span")).toHaveText(numberLabel);
  const caption = (await figure.locator("figcaption").textContent()) ?? "";
  expect(caption).toContain(spec.caption);
  expect(caption).not.toContain(vizDataLabel);

  const details = page.locator(
    `figure:has(svg[data-viz="${spec.name}"]) + details`,
  );
  await expect(details).toHaveCount(1);
  await expect(details).not.toHaveAttribute("open");
  await expect(details.locator("summary")).toHaveText(vizDataLabel);
  await expect(details.locator("table th")).toHaveText([...spec.columns]);
  await expect(details.locator("table td")).toHaveText(spec.rows.flat());
  await expect(img.locator('[class*="-accent"]')).toHaveCount(0);
  await expect(img.locator("[data-highlight]")).toHaveCount(1);
  if (kind === "cells") {
    await expect(img.locator('[class~="fill-highlight"]')).toHaveCount(1);
  } else {
    // A intensidade já é a sanguínea: a seleção é o contorno em tinta.
    await expect(img.locator("[data-highlight]")).toHaveClass(/\bstroke-ink\b/);
    const cells = img.locator("[data-cell]");
    expect(await cells.count()).toBe(25);
    await expect(
      img.locator('[data-cell][class~="fill-highlight"]'),
    ).toHaveCount(25);
  }
}

async function expectDistinctPatterns(page: Page) {
  const ids = await page
    .locator("pattern")
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("id")));
  expect(ids).toHaveLength(4);
  for (const id of ids) expect(id).toBeTruthy();
  expect(new Set(ids).size).toBe(ids.length);
}

async function figureHeight(page: Page, summary: string) {
  await page.evaluate(() => document.fonts.ready);
  return (
    await box(page.locator("figure").filter({ has: imgNamed(page, summary) }))
  ).height;
}

test.describe("exploráveis sem JavaScript", BILINGUAL, () => {
  test.use({ javaScriptEnabled: false });

  test("moldura, dados e controles no HTML [RF-09, RNF-04, RNF-13]", async ({
    page,
    t,
    lang,
  }) => {
    const { step, heat } = explorables(t);
    await open(page, fixtureMdx.text[lang].href);
    await expectIslandFigure(page, t, step, 3, "cells");
    await expectIslandFigure(page, t, heat, 4, "intensity");

    const islands = page.locator("astro-island");
    await expect(islands).toHaveCount(3);
    for (const island of await islands.all()) {
      await expect(island).toHaveAttribute("client", "visible");
    }
    // Os 4 controles das figuras e o Assinar grátis da newsletter (RF-24, T-116).
    await expect(page.getByRole("button")).toHaveCount(5);

    const stepIsland = islandWith(page, step.summary);
    await expect(
      stepIsland.getByRole("button", { name: t.viz.previous, exact: true }),
    ).toBeDisabled();
    await expect(
      stepIsland.getByRole("button", { name: t.viz.next, exact: true }),
    ).toBeDisabled();
    await expect(stepIsland.locator("[aria-live='polite']")).toHaveText(
      stepLive(step, 0),
    );

    const heatIsland = islandWith(page, heat.summary);
    await expect(
      heatIsland.getByRole("slider", {
        name: heat.queryLabel,
        exact: true,
      }),
    ).toBeDisabled();
    await expect(heatIsland.locator("[aria-live='polite']")).toHaveText(
      heat.liveFirst,
    );

    await expectDistinctPatterns(page);
  });

  test("movimento reduzido tira a transição [RNF-02]", async ({
    page,
    t,
    lang,
  }) => {
    const { step } = explorables(t);
    await open(page, fixtureMdx.text[lang].href);
    const stepImg = imgNamed(page, step.summary);
    await expect(stepImg).toHaveCount(1);
    const index = await stepImg
      .locator("rect")
      .evaluateAll((nodes) =>
        nodes.findIndex((node) => node.classList.contains("transition-colors")),
      );
    expect(index).toBeGreaterThanOrEqual(0);
    const rect = stepImg.locator("rect").nth(index);
    expect(
      await rect.evaluate(
        (element) => getComputedStyle(element).transitionProperty,
      ),
    ).toContain("fill");
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(
      await rect.evaluate(
        (element) => getComputedStyle(element).transitionProperty,
      ),
    ).toBe("none");
  });

  test("alvos dos controles [RF-09]", async ({ page, t, lang }) => {
    const { step, heat } = explorables(t);
    await page.setViewportSize({ width: 360, height: 800 });
    await open(page, fixtureMdx.text[lang].href);
    const stepImg = imgNamed(page, step.summary);
    await expect(stepImg).toHaveCount(1);
    const stepIsland = islandWith(page, step.summary);
    for (const name of [t.viz.previous, t.viz.next]) {
      const button = stepIsland.getByRole("button", { name, exact: true });
      await expect(button).toHaveCount(1);
      expect((await box(button)).height).toBeGreaterThanOrEqual(32);
    }
    const range = islandWith(page, heat.summary).getByRole("slider", {
      name: heat.queryLabel,
      exact: true,
    });
    await expect(range).toHaveCount(1);
    expect((await box(range)).height).toBeGreaterThanOrEqual(24);
  });
});

test(
  "hidrata ao rolar até a figura [RF-09, RNF-02]",
  BILINGUAL,
  async ({ page, t, lang }) => {
    const { step, heat } = explorables(t);
    await page.setViewportSize({ width: 1280, height: 800 });
    const requested: string[] = [];
    page.on("request", (request) => {
      requested.push(new URL(request.url()).pathname);
    });
    await open(page, fixtureMdx.text[lang].href);

    const stepImg = imgNamed(page, step.summary);
    await expect(stepImg).toHaveCount(1);
    const heatImg = imgNamed(page, heat.summary);
    await expect(heatImg).toHaveCount(1);

    const stepIsland = islandWith(page, step.summary);
    const heatIsland = islandWith(page, heat.summary);
    const stepUrl = await stepIsland.getAttribute("component-url");
    const heatUrl = await heatIsland.getAttribute("component-url");
    expect(stepUrl).toBeTruthy();
    expect(heatUrl).toBeTruthy();
    if (!stepUrl || !heatUrl) return;
    const stepPath = new URL(stepUrl, page.url()).pathname;
    const heatPath = new URL(heatUrl, page.url()).pathname;
    expect(requested.includes(stepPath)).toBe(false);
    expect(requested.includes(heatPath)).toBe(false);

    async function reveal(img: Locator, componentPath: string) {
      const pending = requested.includes(componentPath)
        ? null
        : page.waitForRequest(
            (request) => new URL(request.url()).pathname === componentPath,
          );
      await img.scrollIntoViewIfNeeded();
      if (pending) await pending;
    }

    await reveal(stepImg, stepPath);
    const stepMark = stepImg.locator("[data-highlight]");
    await expect(stepMark).toHaveCount(1);
    await expect(stepMark).toHaveAttribute("x", "0");
    await expect(stepMark).toHaveAttribute("y", "0");
    const previous = stepIsland.getByRole("button", {
      name: t.viz.previous,
      exact: true,
    });
    const next = stepIsland.getByRole("button", {
      name: t.viz.next,
      exact: true,
    });
    await expect(previous).toBeDisabled();
    await expect(next).toBeEnabled();
    const live = stepIsland.locator("[aria-live='polite']");
    await expect(live).toHaveText(stepLive(step, 0));
    await next.click();
    await expect(live).toHaveText(stepLive(step, 1));
    await expect(stepMark).toHaveAttribute("x", "28");
    await expect(stepMark).toHaveAttribute("y", "0");
    await next.click();
    await expect(live).toHaveText(stepLive(step, 2));
    await expect(stepMark).toHaveAttribute("x", "28");
    await expect(stepMark).toHaveAttribute("y", "28");
    await expect(next).toBeDisabled();
    await previous.click();
    await expect(live).toHaveText(stepLive(step, 1));
    await expect(stepMark).toHaveAttribute("x", "28");
    await expect(stepMark).toHaveAttribute("y", "0");
    await previous.click();
    await expect(live).toHaveText(stepLive(step, 0));
    await expect(stepMark).toHaveAttribute("x", "0");
    await expect(stepMark).toHaveAttribute("y", "0");
    await expect(previous).toBeDisabled();

    await reveal(heatImg, heatPath);
    const range = heatIsland.getByRole("slider", {
      name: heat.queryLabel,
      exact: true,
    });
    await expect(range).toBeEnabled();
    const highlight = heatImg.locator("[data-highlight]");
    await expect(highlight).toHaveAttribute("y", "71");
    await range.focus();
    await page.keyboard.press("ArrowRight");
    await expect(highlight).toHaveAttribute("y", "99");
    await expect(heatIsland.locator("[aria-live='polite']")).toHaveText(
      heat.liveSecond,
    );

    await expectDistinctPatterns(page);
  },
);

test(
  "altura estável ao hidratar [RNF-02]",
  BILINGUAL,
  async ({ t, lang, page, browser, baseURL }) => {
    const { step, heat } = explorables(t);
    await page.setViewportSize({ width: 360, height: 800 });
    await open(page, fixtureMdx.text[lang].href);
    const stepImg = imgNamed(page, step.summary);
    await expect(stepImg).toHaveCount(1);

    expect(baseURL).toBeTruthy();
    if (!baseURL) return;

    const noJs = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 360, height: 800 },
      baseURL,
    });
    try {
      const plain = await noJs.newPage();
      await open(plain, fixtureMdx.text[lang].href);

      const cases = [
        {
          summary: step.summary,
          ready: islandWith(page, step.summary).getByRole("button", {
            name: t.viz.next,
            exact: true,
          }),
          width: step.width,
        },
        {
          summary: heat.summary,
          ready: islandWith(page, heat.summary).getByRole("slider", {
            name: heat.queryLabel,
            exact: true,
          }),
          width: heat.width,
        },
      ];

      for (const item of cases) {
        await imgNamed(page, item.summary).scrollIntoViewIfNeeded();
        await expect(item.ready).toBeEnabled();
        const withJs = await figureHeight(page, item.summary);
        const withoutJs = await figureHeight(plain, item.summary);
        expect(Math.abs(withJs - withoutJs)).toBeLessThanOrEqual(0.5);
      }

      for (const target of [page, plain]) {
        for (const item of cases) {
          await expectAspect(imgNamed(target, item.summary));
        }
      }

      await page.setViewportSize({ width: 1280, height: 800 });
      await plain.setViewportSize({ width: 1280, height: 800 });
      for (const target of [page, plain]) {
        for (const item of cases) {
          const rendered = await box(imgNamed(target, item.summary));
          expect(Math.abs(rendered.width - item.width)).toBeLessThanOrEqual(1);
        }
      }
    } finally {
      await noJs.close();
    }
  },
);
