import { fixtureFormulas, fixtureMd, fixtureMdx } from "./fixtures";
import { BILINGUAL, expect, test } from "./i18n-test";
import { open } from "./page-helpers";

// Igual a `copyResetMs` no script de src/components/ui/CodeCopy.astro.
const copyResetMs = 1500;
const clockStart = new Date("2024-02-02T08:00:00");

// A fixture-md tem um bloco com `title=` e um sem; a fixture-formulas (.md) e
// a fixture-mdx têm fórmulas inline e em bloco, uma por processador.
const withMath = [fixtureFormulas.href, fixtureMdx.href];

test.describe("código e fórmulas [RF-06, RF-07, RNF-01]", () => {
  test("blocos de código têm tokens dos dois temas [RF-06]", async ({
    page,
  }) => {
    await open(page, fixtureMd.href);
    const article = page.getByRole("article");
    const highlighted = article.locator("pre.astro-code");
    const count = await article.locator("pre").count();
    expect(count).toBeGreaterThan(0);
    await expect(highlighted).toHaveCount(count);
    for (let index = 0; index < count; index += 1) {
      const tokens = highlighted
        .nth(index)
        .locator("span[style*='--shiki-light'][style*='--shiki-dark']");
      await expect(tokens).not.toHaveCount(0);
    }
  });

  test("no tema escuro, o código lê --shiki-dark [RF-06, RF-17]", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await open(page, fixtureMd.href);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const tokens = page
      .getByRole("article")
      .locator("pre.astro-code span[style*='--shiki-dark']");
    const count = await tokens.count();
    expect(count).toBeGreaterThan(0);
    const pairs = await tokens.evaluateAll((nodes) =>
      nodes.map((node) => {
        const want = (node as HTMLElement).style
          .getPropertyValue("--shiki-dark")
          .trim();
        const probe = document.createElement("span");
        probe.style.color = want;
        document.body.append(probe);
        const expected = getComputedStyle(probe).color;
        probe.remove();
        return { got: getComputedStyle(node).color, expected };
      }),
    );
    for (const [index, pair] of pairs.entries()) {
      expect.soft(pair.got, `span[${index}]`).toBe(pair.expected);
    }
  });

  test(
    "botão copiar grava o texto do code [RF-06]",
    BILINGUAL,
    async ({ page, context, baseURL, t, lang }) => {
      const copy = t.post.copyCode;
      expect(baseURL).toBeTruthy();
      await context.grantPermissions(["clipboard-read", "clipboard-write"], {
        origin: new URL(baseURL ?? "").origin,
      });
      await page.clock.install({ time: clockStart });
      await open(page, fixtureMd.text[lang].href);
      await page.clock.pauseAt(new Date(clockStart.getTime() + 60 * 60 * 1000));

      const blocks = page.getByRole("article").locator("pre");
      const count = await blocks.count();
      expect(count).toBeGreaterThan(0);
      for (let index = 0; index < count; index += 1) {
        const pre = blocks.nth(index);
        const codeText = await pre
          .locator("code")
          .evaluate((node) => node.textContent ?? "");
        const button = pre
          .locator("..")
          .locator(":scope > *")
          .first()
          .getByRole("button");
        await expect(button).toHaveCount(1);
        await expect(button).toHaveText(copy.idle);
        await expect(button).toHaveAccessibleName(copy.idleName);
        await button.click();
        await expect(button).toHaveText(copy.done);
        await expect(button).toHaveAccessibleName(copy.doneName);
        await expect
          .poll(async () => {
            const text = await page.evaluate(() =>
              navigator.clipboard.readText(),
            );
            return { text, mentionsCopy: text.includes(copy.idle) };
          })
          .toEqual({ text: codeText, mentionsCopy: false });
        await page.clock.fastForward(copyResetMs - 1);
        await expect(button).toHaveText(copy.done);
        await page.clock.fastForward(2);
        await expect(button).toHaveText(copy.idle);
        await expect(button).toHaveAccessibleName(copy.idleName);
      }
    },
  );

  test("barra do bloco [RF-06]", async ({ page }) => {
    await open(page, fixtureMd.href);
    const blocks = page.getByRole("article").locator("pre");
    const count = await blocks.count();
    let named = 0;
    let unnamed = 0;

    for (let index = 0; index < count; index += 1) {
      const bar = await blocks.nth(index).evaluate((pre) => {
        const parent = pre.parentElement;
        const children = parent ? [...parent.children] : [];
        const first = children[0];
        const elementChildren = first ? [...first.children] : [];
        const span = elementChildren.find((child) => child.tagName === "SPAN");
        const spanStyle = span ? getComputedStyle(span) : null;

        return {
          childCount: children.length,
          lastIsPre: children.at(-1) === pre,
          buttonCount: elementChildren.filter(
            (child) => child.tagName === "BUTTON",
          ).length,
          spanCount: elementChildren.filter((child) => child.tagName === "SPAN")
            .length,
          text: span?.textContent ?? "",
          fontFamily: spanStyle?.fontFamily ?? "",
          preFontFamily: getComputedStyle(pre).fontFamily,
          fontSize: spanStyle?.fontSize ?? "",
          color: spanStyle?.color ?? "",
        };
      });

      expect(bar.childCount).toBe(2);
      expect(bar.lastIsPre).toBe(true);
      expect(bar.buttonCount).toBe(1);
      expect([0, 1]).toContain(bar.spanCount);

      if (bar.spanCount === 1) {
        expect(bar.text).not.toBe("");
        expect(bar.fontFamily).toBe(bar.preFontFamily);
        expect(bar.fontSize).toBe("12px");
        expect(bar.color).toBe("rgb(94, 83, 69)");
        named += 1;
      } else {
        unnamed += 1;
      }
    }

    expect(named).toBeGreaterThan(0);
    expect(unnamed).toBeGreaterThan(0);
  });

  test("a home não declara @font-face de KaTeX [RNF-01]", async ({ page }) => {
    await open(page, "/");

    const families = await page.evaluate(() => {
      const found: string[] = [];
      for (const sheet of document.styleSheets) {
        let rules: CSSRuleList;
        try {
          rules = sheet.cssRules;
        } catch {
          continue;
        }
        for (const rule of rules) {
          if (
            rule instanceof CSSFontFaceRule &&
            rule.style.fontFamily.includes("KaTeX")
          ) {
            found.push(rule.style.fontFamily);
          }
        }
      }
      return found;
    });

    expect(families).toEqual([]);
  });
});

test.describe("código e fórmulas sem JavaScript [RF-06, RF-07]", () => {
  test.use({ javaScriptEnabled: false });

  test(
    "sem JavaScript o bloco existe e não há botão [RF-06]",
    BILINGUAL,
    async ({ page, t, lang }) => {
      await open(page, fixtureMd.text[lang].href);
      const article = page.getByRole("article");
      expect(await article.locator("pre.astro-code").count()).toBeGreaterThan(
        0,
      );
      await expect(
        page.getByRole("button", {
          name: t.post.copyCode.idleName,
          exact: true,
        }),
      ).toHaveCount(0);

      const blocks = article.locator("pre");
      const count = await blocks.count();
      let names = 0;
      for (let index = 0; index < count; index += 1) {
        const span = blocks
          .nth(index)
          .locator("..")
          .locator(":scope > *")
          .first()
          .locator(":scope > span");
        if ((await span.count()) === 0) continue;
        await expect(span).toHaveCount(1);
        await expect(span).toBeVisible();
        expect(await span.evaluate((node) => node.textContent ?? "")).not.toBe(
          "",
        );
        names += 1;
      }
      expect(names).toBeGreaterThan(0);
    },
  );

  test("cada fórmula do KaTeX leva MathML [RF-07]", async ({ page }) => {
    for (const href of withMath) {
      await test.step(href, async () => {
        await open(page, href);
        const counts = await page.evaluate(() => {
          const nodes = [...document.querySelectorAll(".katex")];
          return {
            katex: nodes.length,
            withMathml: nodes.filter((node) =>
              node.querySelector(".katex-mathml math"),
            ).length,
          };
        });
        expect(counts.katex).toBeGreaterThan(0);
        expect(counts.withMathml).toBe(counts.katex);
      });
    }
  });

  test("marcação e CSS do KaTeX da mesma versão [RF-07]", async ({ page }) => {
    for (const href of withMath) {
      await test.step(href, async () => {
        await open(page, href);
        const positions = await page.evaluate(() =>
          [...document.querySelectorAll(".katex .katex-html")].map((html) => {
            const child = html.firstElementChild;
            return child ? getComputedStyle(child).position : "";
          }),
        );
        expect(positions.length, href).toBeGreaterThan(0);
        expect.soft(positions, href).toEqual(positions.map(() => "relative"));
      });
    }
  });
});
