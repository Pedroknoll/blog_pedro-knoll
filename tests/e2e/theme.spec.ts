import type { Page } from "@playwright/test";

import { fixtureMd, fixtureMdx } from "./fixtures";
import { isPostPath } from "./published-posts";
import { blockGiscus } from "./giscus";
import { BILINGUAL, expect, test, type Literals } from "./i18n-test";
import {
  applyTheme,
  channels,
  colorsMatch,
  open,
  type Channels,
} from "./page-helpers";

// O widget de giscus.app não entra nestes testes (RF-19, T-28).
test.beforeEach(async ({ page }) => {
  await blockGiscus(page);
});

const tokens = [
  "surface",
  "sheet",
  "ink",
  "muted",
  "pencil",
  "line",
  "accent",
  "brand",
  "highlight",
  "success",
  "grid",
  "grid-strong",
] as const;

type Token = (typeof tokens)[number];
const light: Record<Token, Channels> = {
  surface: { r: 250, g: 249, b: 245, a: 1 },
  sheet: { r: 240, g: 238, b: 230, a: 1 },
  ink: { r: 42, g: 33, b: 24, a: 1 },
  muted: { r: 94, g: 83, b: 69, a: 1 },
  pencil: { r: 123, g: 111, b: 90, a: 1 },
  line: { r: 60, g: 40, b: 20, a: 0.16 },
  accent: { r: 31, g: 75, b: 122, a: 1 },
  brand: { r: 194, g: 87, b: 28, a: 1 },
  highlight: { r: 163, g: 57, b: 42, a: 1 },
  success: { r: 46, g: 107, b: 90, a: 1 },
  grid: { r: 42, g: 33, b: 24, a: 0.03 },
  "grid-strong": { r: 42, g: 33, b: 24, a: 0.065 },
};

const dark: Record<Token, Channels> = {
  surface: { r: 14, g: 34, b: 54, a: 1 },
  sheet: { r: 22, g: 50, b: 80, a: 1 },
  ink: { r: 232, g: 238, b: 243, a: 1 },
  muted: { r: 169, g: 186, b: 203, a: 1 },
  pencil: { r: 134, g: 158, b: 182, a: 1 },
  line: { r: 232, g: 238, b: 243, a: 0.18 },
  accent: { r: 141, g: 184, b: 232, a: 1 },
  brand: { r: 240, g: 154, b: 92, a: 1 },
  highlight: { r: 238, g: 138, b: 116, a: 1 },
  success: { r: 124, g: 199, b: 174, a: 1 },
  grid: { r: 232, g: 238, b: 243, a: 0.025 },
  "grid-strong": { r: 232, g: 238, b: 243, a: 0.055 },
};

function isMissing(color: string) {
  try {
    const got = channels(color);
    return got.r === 1 && got.g === 2 && got.b === 3 && got.a === 1;
  } catch {
    return false;
  }
}

async function probeColors(page: Page): Promise<Record<Token, string>> {
  await page.evaluate((names) => {
    const host = document.createElement("div");
    host.id = "color-probes";
    for (const name of names) {
      const el = document.createElement("span");
      el.dataset.probe = name;
      el.style.color = `var(--color-${name}, rgb(1, 2, 3))`;
      el.textContent = name;
      host.append(el);
    }
    document.body.append(host);
  }, tokens);

  await expect(page.locator("#color-probes")).toHaveCount(1);
  for (const token of tokens) {
    await expect(page.locator(`[data-probe="${token}"]`)).toHaveCount(1);
  }

  const read = await page.locator("#color-probes span").evaluateAll((nodes) =>
    nodes.map((node) => ({
      token: (node as HTMLElement).dataset.probe ?? "",
      color: getComputedStyle(node).color,
    })),
  );
  return Object.fromEntries(
    read.map((item) => [item.token, item.color]),
  ) as Record<Token, string>;
}

for (const theme of ["light", "dark"] as const) {
  const label = theme === "light" ? "clara" : "escura";
  const table = theme === "light" ? light : dark;

  test(`T1 paleta ${label}`, async ({ page }) => {
    await open(page, "/");
    await applyTheme(page, theme);
    const colors = await probeColors(page);

    for (const token of tokens) {
      const missing = isMissing(colors[token]);
      expect.soft(missing, `token --color-${token} não existe`).toBe(false);
      if (missing) continue;
      const got = channels(colors[token]);
      const want = table[token];
      expect.soft(got.r, token).toBe(want.r);
      expect.soft(got.g, token).toBe(want.g);
      expect.soft(got.b, token).toBe(want.b);
      // Chrome guarda o alfa em 8 bits: 0.065 vira 17/255 e sai como 0.067.
      expect
        .soft(Math.round(got.a * 255), token)
        .toBe(Math.round(want.a * 255));
    }
  });

  test(
    `T2 papéis ${theme === "light" ? "claros" : "escuros"}`,
    BILINGUAL,
    async ({ page, t, lang }) => {
      const mdHref = fixtureMd.text[lang].href;
      const mdxHref = fixtureMdx.text[lang].href;
      const pages = [t.paths.home, mdHref, mdxHref];

      let linkTotal = 0;

      function requireToken(color: string, token: Token, where: string) {
        if (!isMissing(color)) return true;
        expect
          .soft(false, `${where}: token --color-${token} não existe`)
          .toBe(true);
        return false;
      }

      function softRole(actual: string, expected: string, where: string) {
        expect
          .soft(
            colorsMatch(actual, expected),
            `${where}: ${actual} ≠ ${expected}`,
          )
          .toBe(true);
      }

      for (const path of pages) {
        await open(page, path);
        await applyTheme(page, theme);
        const colors = await probeColors(page);

        await expect(page.locator("body")).toHaveCount(1);
        const body = await page.locator("body").evaluate((node) => {
          const style = getComputedStyle(node);
          return { background: style.backgroundColor, color: style.color };
        });
        if (requireToken(colors.ink, "ink", `${path} body color`)) {
          softRole(body.color, colors.ink, `${path} body color`);
        }
        if (requireToken(colors.surface, "surface", `${path} fundo do body`)) {
          softRole(body.background, colors.surface, `${path} fundo do body`);
        }

        const footer = page.getByRole("contentinfo");
        await expect(footer).toHaveCount(1);
        const muted = await footer.evaluate(
          (node) => getComputedStyle(node).color,
        );
        if (requireToken(colors.muted, "muted", `${path} footer`)) {
          softRole(muted, colors.muted, `${path} footer`);
        }

        if (path === mdHref) {
          const pres = page.getByRole("article").locator("pre.astro-code");
          const region = page.getByRole("region", {
            name: t.appendix.region,
            exact: true,
          });
          await expect(pres).not.toHaveCount(0);
          await expect(
            region,
            `${path} region ${t.appendix.region}`,
          ).toHaveCount(1);

          const count = await pres.count();
          for (let index = 0; index < count; index += 1) {
            const paint = await pres.nth(index).evaluate((node) => {
              const style = getComputedStyle(node);
              return {
                background: style.backgroundColor,
                border: style.borderTopColor,
              };
            });
            const sheetWhere = `${path} fundo do pre`;
            const lineWhere = `${path} borda do pre`;
            if (requireToken(colors.sheet, "sheet", sheetWhere)) {
              softRole(paint.background, colors.sheet, sheetWhere);
            }
            if (requireToken(colors.line, "line", lineWhere)) {
              softRole(paint.border, colors.line, lineWhere);
            }
          }

          // T-117: sem faixa sheet; o rótulo de cada seção tem filete em
          // tinta e os itens das citações são separados por tracejado em line.
          const labels = region.locator("[data-appendix-label]");
          const labelCount = await labels.count();
          expect(labelCount, `${path} rótulos`).toBeGreaterThan(0);
          for (let index = 0; index < labelCount; index += 1) {
            const paint = await labels.nth(index).evaluate((node) => {
              const style = getComputedStyle(node);
              return { color: style.color, border: style.borderBottomColor };
            });
            const labelWhere = `${path} rótulo[${index}]`;
            if (requireToken(colors.muted, "muted", labelWhere)) {
              softRole(paint.color, colors.muted, labelWhere);
            }
            const ruleWhere = `${path} filete do rótulo[${index}]`;
            if (requireToken(colors.ink, "ink", ruleWhere)) {
              softRole(paint.border, colors.ink, ruleWhere);
            }
          }

          const groupLabels = region.locator("h3");
          const groupCount = await groupLabels.count();
          expect(groupCount, `${path} h3`).toBeGreaterThan(0);
          for (let index = 0; index < groupCount; index += 1) {
            const color = await groupLabels
              .nth(index)
              .evaluate((node) => getComputedStyle(node).color);
            const where = `${path} h3[${index}]`;
            if (requireToken(colors.muted, "muted", where)) {
              softRole(color, colors.muted, where);
            }
          }

          const metas = region.locator("ol > li > p");
          const metaCount = await metas.count();
          expect(metaCount, `${path} li > p`).toBeGreaterThan(0);
          for (let index = 0; index < metaCount; index += 1) {
            const color = await metas
              .nth(index)
              .evaluate((node) => getComputedStyle(node).color);
            const where = `${path} li > p[${index}]`;
            if (requireToken(colors.muted, "muted", where)) {
              softRole(color, colors.muted, where);
            }
          }

          const bandItems = region.locator("ol > li");
          const bandItemCount = await bandItems.count();
          expect(bandItemCount, `${path} li`).toBeGreaterThan(0);
          for (let index = 0; index < bandItemCount; index += 1) {
            const paint = await bandItems.nth(index).evaluate((node) => {
              const number = node.querySelector("[data-citation-n]");
              return {
                number: number ? getComputedStyle(number).color : "",
                dash: getComputedStyle(node).borderBottomColor,
              };
            });
            const where = `${path} [n][${index}]`;
            if (requireToken(colors.muted, "muted", where)) {
              softRole(paint.number, colors.muted, where);
            }
            const dashWhere = `${path} tracejado[${index}]`;
            if (requireToken(colors.line, "line", dashWhere)) {
              softRole(paint.dash, colors.line, dashWhere);
            }
          }

          const bandLinks = region.locator("a");
          const bandCount = await bandLinks.count();
          expect(bandCount, `${path} faixa`).toBeGreaterThan(0);
          linkTotal += bandCount;
          for (let index = 0; index < bandCount; index += 1) {
            await expect(bandLinks.nth(index)).toBeAttached();
            const color = await bandLinks
              .nth(index)
              .evaluate((node) => getComputedStyle(node).color);
            const where = `${path} faixa a[${index}]`;
            if (requireToken(colors.accent, "accent", where)) {
              softRole(color, colors.accent, where);
            }
          }
        }

        if (!isPostPath(path, lang)) continue;
        const links = page.locator("article .prose a:not(.not-prose a)");
        const count = await links.count();
        linkTotal += count;
        for (let index = 0; index < count; index += 1) {
          await expect(links.nth(index)).toBeAttached();
          const color = await links
            .nth(index)
            .evaluate((node) => getComputedStyle(node).color);
          const where = `${path} .prose a[${index}]`;
          if (requireToken(colors.accent, "accent", where)) {
            softRole(color, colors.accent, where);
          }
        }

        if (path === mdxHref) {
          const wasm = await paintOf(page, t.post.notebook.open);
          const gpu = await paintOf(page, t.post.notebook.openGpu);
          softRole(wasm.color, colors.surface, `${path} Abrir no marimo texto`);
          softRole(
            wasm.background,
            colors.ink,
            `${path} Abrir no marimo fundo`,
          );
          softRole(gpu.color, colors.ink, `${path} Abrir com GPU texto`);
          softRole(gpu.border, colors.ink, `${path} Abrir com GPU borda`);
        }
      }

      expect(linkTotal, "nenhum link na prosa dos posts").toBeGreaterThan(0);
    },
  );
}

async function paintOf(page: Page, name: string) {
  const link = page
    .getByRole("article")
    .getByRole("link", { name, exact: true });
  await expect(link, name).toHaveCount(1);
  return link.evaluate((node) => {
    const style = getComputedStyle(node);
    return {
      color: style.color,
      background: style.backgroundColor,
      border: style.borderTopColor,
    };
  });
}

// ---------------------------------------------------------------------------
// RF-17, T-24: o controle de tema, a escolha gravada, o sistema e o flash.

const themeKey = "pk-theme";

function themeGroup(page: Page, t: Literals) {
  return page.getByRole("banner").getByRole("group", {
    name: t.theme.label,
    exact: true,
  });
}

function themeButton(page: Page, t: Literals, theme: "light" | "dark") {
  return themeGroup(page, t).getByRole("button", {
    name: t.theme[theme],
    exact: true,
  });
}

type SystemWindow = Window & { __systemChange?: Promise<void> };

// O `change` vai a cada MediaQueryList na ordem em que foram criadas: uma
// criada pelo teste dispara depois da do ThemeToggle, e a página já reagiu.
async function watchSystemChange(page: Page) {
  await page.evaluate((query) => {
    (window as SystemWindow).__systemChange = new Promise<void>((resolve) => {
      matchMedia(query).addEventListener("change", () => resolve(), {
        once: true,
      });
    });
  }, "(prefers-color-scheme: dark)");
}

async function systemChanged(page: Page) {
  await page.evaluate(() => (window as SystemWindow).__systemChange);
}

async function rootTheme(page: Page) {
  return page.evaluate(() => document.documentElement.dataset.theme);
}

async function storedTheme(page: Page) {
  return page.evaluate((key) => localStorage.getItem(key), themeKey);
}

async function bodyBackground(page: Page) {
  return page
    .locator("body")
    .evaluate((node) => getComputedStyle(node).backgroundColor);
}

function rgbOf(value: Channels) {
  return `rgb(${value.r}, ${value.g}, ${value.b})`;
}

async function expectPressed(page: Page, t: Literals, theme: "light" | "dark") {
  await expect(themeButton(page, t, "light")).toHaveAttribute(
    "aria-pressed",
    theme === "light" ? "true" : "false",
  );
  await expect(themeButton(page, t, "dark")).toHaveAttribute(
    "aria-pressed",
    theme === "dark" ? "true" : "false",
  );
}

test.describe("tema [RF-17]", BILINGUAL, () => {
  test("T5 controle segmentado no header [RF-17]", async ({ page, t }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await open(page, t.paths.home);
    const group = themeGroup(page, t);
    await expect(group).toBeVisible();
    await expect(group.getByRole("button")).toHaveCount(2);
    await expectPressed(page, t, "light");

    for (const name of ["light", "dark"] as const) {
      const box = await themeButton(page, t, name).boundingBox();
      expect(box, name).not.toBeNull();
      if (!box) return;
      expect(Math.round(box.width), name).toBe(36);
      expect(Math.round(box.height), name).toBe(32);
      await expect(themeButton(page, t, name).locator("svg")).toHaveCount(1);
    }

    const colors = await probeColors(page);
    const active = await themeButton(page, t, "light").evaluate((node) => {
      const style = getComputedStyle(node);
      return { background: style.backgroundColor, color: style.color };
    });
    expect(colorsMatch(active.background, colors.ink)).toBe(true);
    expect(colorsMatch(active.color, colors.surface)).toBe(true);
    const idle = await themeButton(page, t, "dark").evaluate(
      (node) => getComputedStyle(node).color,
    );
    expect(colorsMatch(idle, colors.muted)).toBe(true);
    await expect(group).toHaveCSS("border-top-left-radius", "6px");
  });

  test("T6 a escolha grava e aplica data-theme", async ({ page, t, lang }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await open(page, fixtureMd.text[lang].href);
    await themeButton(page, t, "dark").click();
    expect(await rootTheme(page)).toBe("dark");
    expect(await storedTheme(page)).toBe("dark");
    await expectPressed(page, t, "dark");
    expect(colorsMatch(await bodyBackground(page), rgbOf(dark.surface))).toBe(
      true,
    );

    await page.reload();
    expect(await rootTheme(page)).toBe("dark");
    await expectPressed(page, t, "dark");

    await page.emulateMedia({ colorScheme: "dark" });
    await themeButton(page, t, "light").click();
    expect(await storedTheme(page)).toBe("light");
    await page.reload();
    expect(await rootTheme(page)).toBe("light");
    await expectPressed(page, t, "light");
    expect(colorsMatch(await bodyBackground(page), rgbOf(light.surface))).toBe(
      true,
    );
  });

  test("T7 sem escolha, segue o sistema", async ({ page, t }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await open(page, t.paths.home);
    expect(await rootTheme(page)).toBe("dark");
    await expectPressed(page, t, "dark");
    expect(await storedTheme(page)).toBeNull();

    await page.emulateMedia({ colorScheme: "light" });
    await expect.poll(() => rootTheme(page)).toBe("light");
    await expectPressed(page, t, "light");

    await page.reload();
    expect(await rootTheme(page)).toBe("light");

    // Com escolha gravada, a troca do sistema não muda a página.
    await themeButton(page, t, "light").click();
    await watchSystemChange(page);
    await page.emulateMedia({ colorScheme: "dark" });
    await systemChanged(page);
    expect(await rootTheme(page)).toBe("light");
  });

  for (const source of ["escolha", "sistema"] as const) {
    test(`T8 sem flash (${source})`, async ({ page, lang }) => {
      await page.emulateMedia({
        colorScheme: source === "sistema" ? "dark" : "light",
      });
      await page.addInitScript(
        ({ key, store }) => {
          if (store) localStorage.setItem(key, "dark");
          const record = window as unknown as { __themeAtBody?: string };
          new MutationObserver((records, observer) => {
            for (const item of records) {
              for (const node of item.addedNodes) {
                if (node.nodeName !== "BODY") continue;
                record.__themeAtBody =
                  document.documentElement.dataset.theme ?? "(nenhum)";
                observer.disconnect();
                return;
              }
            }
          }).observe(document, { childList: true, subtree: true });
        },
        { key: themeKey, store: source === "escolha" },
      );
      await open(page, fixtureMd.text[lang].href);
      const atBody = await page.evaluate(
        () => (window as unknown as { __themeAtBody?: string }).__themeAtBody,
      );
      expect(atBody).toBe("dark");

      const head = await page.evaluate(() =>
        [...document.head.querySelectorAll("script")]
          .filter((script) => (script.textContent ?? "").includes("pk-theme"))
          .map((script) => ({
            type: script.getAttribute("type"),
            src: script.hasAttribute("src"),
            async: script.hasAttribute("async"),
            defer: script.hasAttribute("defer"),
          })),
      );
      expect(head).toEqual([
        { type: null, src: false, async: false, defer: false },
      ]);
    });
  }

  test("T10 figuras no escuro [RF-09]", async ({ page, lang }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await open(page, fixtureMdx.text[lang].href);
    expect(await rootTheme(page)).toBe("dark");
    const figures = page.locator("svg[data-viz]");
    const count = await figures.count();
    expect(count).toBeGreaterThan(0);
    const darkRgb = new Set(Object.values(dark).map(rgbOf));
    const lightOnly = new Set(
      Object.values(light)
        .map(rgbOf)
        .filter((color) => !darkRgb.has(color)),
    );

    let painted = 0;
    for (let index = 0; index < count; index += 1) {
      const paints = await figures.nth(index).evaluate((svg) => {
        // Só os elementos que pintam: svg, g, title e pattern herdam o fill
        // preto padrão do SVG sem desenhar nada.
        const out: string[] = [];
        const shapes =
          "rect, circle, ellipse, line, path, polygon, polyline, text, tspan";
        for (const node of svg.querySelectorAll(shapes)) {
          const style = getComputedStyle(node);
          for (const value of [style.fill, style.stroke]) {
            if (!value || value === "none" || value.startsWith("url(")) {
              continue;
            }
            out.push(value);
          }
        }
        return out;
      });
      for (const value of paints) {
        let parsed: Channels;
        try {
          parsed = channels(value);
        } catch {
          expect.soft(false, `figura ${index}: cor ${value}`).toBe(true);
          continue;
        }
        if (parsed.a === 0) continue;
        painted += 1;
        const rgb = rgbOf(parsed);
        expect
          .soft(lightOnly.has(rgb), `figura ${index}: ${rgb} é clara`)
          .toBe(false);
        expect
          .soft(darkRgb.has(rgb), `figura ${index}: ${rgb} fora da paleta`)
          .toBe(true);
      }
    }
    expect(painted).toBeGreaterThan(0);
  });
});

test.describe("tema sem JavaScript [RF-17]", BILINGUAL, () => {
  test.use({ javaScriptEnabled: false });

  for (const scheme of ["light", "dark"] as const) {
    test(`T9 segue o sistema ${scheme === "light" ? "claro" : "escuro"}`, async ({
      page,
      t,
      lang,
    }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await open(page, fixtureMd.text[lang].href);
      await expect(themeGroup(page, t)).toBeHidden();
      const colors = await probeColors(page);
      const table = scheme === "light" ? light : dark;
      for (const token of tokens) {
        const got = channels(colors[token]);
        const want = table[token];
        expect
          .soft(
            rgbOf(got) === rgbOf(want) &&
              Math.round(got.a * 255) === Math.round(want.a * 255),
            `${scheme} ${token}: ${colors[token]}`,
          )
          .toBe(true);
      }
    });
  }
});
