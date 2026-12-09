import type { Locator } from "@playwright/test";

import { diskPosts } from "./disk-posts";
import {
  fixtureFormulas,
  fixtureMd,
  fixtureMdx,
  fixtureSemTitulos,
  fixtureTag,
} from "./fixtures";
import { BILINGUAL, expect, test } from "./i18n-test";
import {
  dateLabel,
  firstFamily,
  fulfillVotes,
  open,
  tokenColor,
  variableFamily,
  WIDTHS,
} from "./page-helpers";

// Listas inteiras (T-131, SPEC RF-02): lateral com o h1, a contagem e o
// filtro; a lista sob o rótulo `/ LISTAGEM`; o item com a data, o título, a
// descrição em até 2 linhas, o tempo e os votos (só com 1 ou mais). Em
// /prototipos/, a miniatura. /mais-votados/ tem o item do ranking, no fim.

const PIXELS_TO_SIGNIFICANCE = 3;

type Box = { top: number; bottom: number; left: number; right: number };

async function partsOf(article: Locator) {
  return article.evaluate((root) => {
    const box = (node: Element | null | undefined): Box | null => {
      if (!node || !(node instanceof HTMLElement || node instanceof SVGElement))
        return null;
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return null;
      return {
        top: rect.top,
        bottom: rect.bottom,
        left: rect.left,
        right: rect.right,
      };
    };
    return {
      date: box(root.querySelector("time")),
      thumb: box(root.querySelector("[data-thumb]")),
      title: box(root.querySelector(":is(h2, h3)")),
      description: box(root.querySelector("[data-description]")),
      reading: box(root.querySelector("[data-reading]")),
      votes: box(root.querySelector("[data-votes]")),
      position: box(root.querySelector("[data-rank-position]")),
    };
  });
}

test.describe("listas inteiras [RF-02]", BILINGUAL, () => {
  test("um rótulo / LISTAGEM, a data completa e o título em h3", async ({
    page,
    t,
    lang,
  }) => {
    const posts = diskPosts({ lang });
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await open(page, t.paths.blog);
      const section = page.locator("[data-list-section]");
      await expect(section).toHaveCount(1);
      const label = section.locator("h2");
      await expect(label).toHaveCount(1);
      await expect(label).toHaveText(t.lists.label);
      const rule = await label.evaluate(
        (node) =>
          getComputedStyle(node.parentElement ?? node).borderBottomWidth,
      );
      expect(rule).toBe(width === 360 ? "2px" : "1px");
      const times = page.locator("[data-listing] article time");
      await expect(times).toHaveCount(posts.length);
      for (const [row, post] of posts.entries()) {
        await expect(times.nth(row)).toHaveAttribute("datetime", post.date);
        await expect(times.nth(row)).toHaveText(dateLabel(post.date, lang));
      }
      await expect(page.locator("[data-listing] article h3")).toHaveCount(
        posts.length,
      );
      await expect(page.locator("[data-listing] article h2")).toHaveCount(0);
      const listBox = await page.locator("[data-listing]").boundingBox();
      const labelBox = await label.boundingBox();
      if (!listBox || !labelBox) throw new Error("sem caixa");
      expect(listBox.y).toBeGreaterThanOrEqual(labelBox.y + labelBox.height);
    }
  });

  test("lateral com h1, contagem e filtro de lg em diante", async ({
    page,
    t,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const listPath of [
      t.paths.blog,
      t.paths.articles,
      t.paths.prototypes,
    ]) {
      await test.step(listPath, async () => {
        await open(page, listPath);
        const h1 = await page.locator("h1").boundingBox();
        const count = await page.locator("[data-count]").boundingBox();
        const select = await page.locator("#filtro-tag").boundingBox();
        const list = await page.locator("[data-list-section]").boundingBox();
        if (!h1 || !count || !select || !list) throw new Error("sem caixa");
        expect(count.y).toBeGreaterThan(h1.y);
        expect(select.y).toBeGreaterThan(count.y);
        expect(select.x + select.width).toBeLessThanOrEqual(list.x);
        expect(Math.abs(list.y - h1.y)).toBeLessThan(40);
      });
    }
    await page.setViewportSize({ width: 360, height: 800 });
    await open(page, t.paths.blog);
    const select = await page.locator("#filtro-tag").boundingBox();
    const list = await page.locator("[data-listing]").boundingBox();
    if (!select || !list) throw new Error("sem caixa");
    expect(list.y).toBeGreaterThan(select.y + select.height);
  });

  test("/tags/<tag>/ tem a contagem e não tem filtro", async ({
    page,
    t,
    lang,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await open(page, t.paths.tag(fixtureTag));
    await expect(page.locator("#filtro-tag")).toHaveCount(0);
    const tagged = diskPosts({ lang }).filter((post) =>
      post.tags.includes(fixtureTag),
    );
    await expect(page.locator("[data-count]")).toHaveText(
      `${tagged.length} posts`,
    );
  });

  test("item em colunas de sm em diante e empilhado abaixo", async ({
    page,
    t,
    lang,
  }) => {
    await page.route("**/api/votes", (route) =>
      route.fulfill(
        fulfillVotes({
          votes: Object.fromEntries(
            diskPosts({ lang }).map((post) => [post.slug, 10]),
          ),
        }),
      ),
    );
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      // O item é um componente só; /prototipos/ acrescenta a miniatura.
      for (const listPath of [t.paths.blog, t.paths.prototypes]) {
        await test.step(`${listPath} ${width}px`, async () => {
          await open(page, listPath);
          const item = page.locator("[data-listing] article").first();
          await expect(item.locator("[data-votes]")).toBeVisible();
          const parts = await partsOf(item);
          const { date, title, description, reading, votes } = parts;
          if (!date || !title || !description || !reading || !votes) {
            throw new Error(JSON.stringify(parts));
          }
          expect(description.top).toBeGreaterThanOrEqual(title.bottom - 1);
          if (width === 360) {
            expect(title.top).toBeGreaterThanOrEqual(date.bottom - 1);
            expect(reading.top).toBeGreaterThanOrEqual(description.bottom - 1);
            expect(Math.abs(votes.top - reading.top)).toBeLessThan(3);
            expect(votes.left).toBeGreaterThan(reading.right);
          } else {
            // A altura de cada coluna é do teste "colunas centradas".
            expect(date.right).toBeLessThanOrEqual(title.left);
            expect(reading.left).toBeGreaterThanOrEqual(title.right);
            expect(reading.left).toBeGreaterThanOrEqual(description.right);
            expect(votes.top).toBeGreaterThanOrEqual(reading.bottom - 1);
            expect(Math.abs(votes.left - reading.left)).toBeLessThanOrEqual(1);
          }
        });
      }
    }
  });

  test("de sm em diante, as colunas centradas na altura do item", async ({
    page,
    t,
    lang,
  }) => {
    // A data, o bloco do título (com a descrição), a miniatura e o tempo ficam
    // no centro vertical do item; o NOVO e os votos pendem abaixo, sem mudar
    // esse centro (T-131). Vale também para a faixa / RECENTES da home.
    await page.route("**/api/votes", (route) =>
      route.fulfill(
        fulfillVotes({
          votes: Object.fromEntries(
            diskPosts({ lang }).map((post) => [post.slug, 3]),
          ),
        }),
      ),
    );
    await page.clock.setFixedTime(new Date("2000-01-05T12:00:00Z"));
    for (const width of [640, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const listPath of [t.paths.home, t.paths.blog, t.paths.prototypes]) {
        await test.step(`${listPath} ${width}px`, async () => {
          await open(page, listPath);
          const scope =
            listPath === t.paths.home
              ? page.locator("section").filter({
                  has: page.locator("h2", { hasText: t.home.recent }),
                })
              : page.locator("[data-list-section]");
          const items = scope.locator("article");
          await expect(items.first()).toBeVisible();
          if (listPath !== t.paths.home) {
            await expect(items.first().locator("[data-votes]")).toBeVisible();
          }
          const count = await items.count();
          for (let index = 0; index < count; index += 1) {
            const centers = await items.nth(index).evaluate((root) => {
              const middle = (node: Element | null) => {
                if (!node) return null;
                const rect = node.getBoundingClientRect();
                return (rect.top + rect.bottom) / 2;
              };
              const style = getComputedStyle(root);
              const box = root.getBoundingClientRect();
              const content =
                (box.top +
                  Number.parseFloat(style.paddingTop) +
                  box.bottom -
                  Number.parseFloat(style.paddingBottom)) /
                2;
              const title = root.querySelector(":is(h2, h3)");
              const description = root.querySelector("[data-description]");
              const block =
                title && description
                  ? (title.getBoundingClientRect().top +
                      description.getBoundingClientRect().bottom) /
                    2
                  : middle(title);
              return {
                content,
                date: middle(root.querySelector("time")),
                block,
                reading: middle(root.querySelector("[data-reading]")),
                thumb: middle(root.querySelector("[data-thumb]")),
                novo: (
                  root.querySelector("[data-novo]")?.textContent ?? ""
                ).trim(),
              };
            });
            const label = `${listPath} ${width}px #${index} ${JSON.stringify(centers)}`;
            for (const key of ["date", "block", "reading", "thumb"] as const) {
              const value = centers[key];
              if (value === null) continue;
              expect(
                Math.abs(value - centers.content),
                `${label} ${key}`,
              ).toBeLessThanOrEqual(1.5);
            }
          }
        });
      }
    }
  });

  test("descrição em até 2 linhas e tempo em minutos", async ({
    page,
    t,
    lang,
  }) => {
    await open(page, t.paths.blog);
    const item = page
      .locator("[data-listing] article")
      .filter({ has: page.locator(`a[href="${fixtureMd.text[lang].href}"]`) });
    const description = item.locator("[data-description]");
    await expect(description).toHaveText(fixtureMd.text[lang].description);
    await expect(description).toHaveCSS("-webkit-line-clamp", "2");
    const reading = item.locator("[data-reading]");
    const shown = (
      await reading.evaluate((node) => {
        const clone = node.cloneNode(true) as HTMLElement;
        for (const hidden of clone.querySelectorAll(".sr-only")) {
          hidden.remove();
        }
        return clone.textContent ?? "";
      })
    )
      .replace(/\s+/g, " ")
      .trim();
    expect(shown).toMatch(t.reading.shown);
    await expect(reading).toHaveAttribute("title", t.reading.titleOf(shown));
    await expect(reading.locator("svg")).toHaveAttribute("aria-hidden", "true");
    await expect(item.locator("[data-rank-position]")).toHaveCount(0);
    await expect(item.getByText(t.kinds.pattern)).toHaveCount(0);

    const title = item.locator("h3");
    const display = await variableFamily(page, "--font-plex-condensed");
    expect(
      firstFamily(
        await title.evaluate((node) => getComputedStyle(node).fontFamily),
      ),
    ).toBe(display);
    await expect(title).toHaveCSS("font-weight", "600");

    await open(page, fixtureMd.text[lang].href);
    await expect(
      page.locator("article header [data-post-meta] [data-reading]"),
    ).toContainText(shown);
  });

  test("votos só com 1 ou mais", async ({ page, t, lang }) => {
    const slug = fixtureMd.slug;
    const others = diskPosts({ lang })
      .map((post) => post.slug)
      .filter((other) => other !== slug);
    await page.route("**/api/votes", (route) =>
      route.fulfill(
        fulfillVotes({
          votes: {
            [slug]: 1,
            ...Object.fromEntries(others.map((other) => [other, 0])),
          },
        }),
      ),
    );
    await open(page, t.paths.blog);
    const items = page.locator("[data-listing] article");
    const target = items.filter({
      has: page.locator(`a[href="${fixtureMd.text[lang].href}"]`),
    });
    await expect(target.locator("[data-votes]")).toBeVisible();
    await expect(target.locator("[data-vote-value]")).toHaveText("1");
    await expect(target.locator("[data-vote-word]")).toHaveText(t.votes.one);
    const rest = items.filter({
      hasNot: page.locator(`a[href="${fixtureMd.text[lang].href}"]`),
    });
    const count = await rest.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index += 1) {
      await expect(rest.nth(index).locator("[data-votes]")).toBeHidden();
    }

    await page.unrouteAll({ behavior: "ignoreErrors" });
    await page.route("**/api/votes", (route) =>
      route.fulfill(fulfillVotes({}, 500)),
    );
    const failed = page.waitForResponse((response) =>
      response.url().includes("/api/votes"),
    );
    await open(page, t.paths.blog);
    await failed;
    const all = await items.count();
    for (let index = 0; index < all; index += 1) {
      await expect(items.nth(index).locator("[data-votes]")).toBeHidden();
    }
  });

  test("título em 20 px abaixo de sm e 26 px de sm em diante", async ({
    page,
    t,
  }) => {
    for (const [width, size] of [
      [360, "20px"],
      [1280, "26px"],
    ] as const) {
      await page.setViewportSize({ width, height: 800 });
      await open(page, t.paths.blog);
      const headings = page.locator("[data-listing] article h3");
      const count = await headings.count();
      expect(count).toBeGreaterThan(0);
      for (let index = 0; index < count; index += 1) {
        await expect(headings.nth(index)).toHaveCSS("font-size", size);
      }
    }
  });

  test("miniatura só em /prototipos/", async ({ page, t, lang }) => {
    for (const [width, size] of [
      [360, { width: 72, height: 54 }],
      [1280, { width: 96, height: 72 }],
    ] as const) {
      await page.setViewportSize({ width, height: 800 });
      await open(page, t.paths.prototypes);
      const items = page.locator("[data-listing] article");
      const count = await items.count();
      expect(count).toBeGreaterThan(0);
      for (let index = 0; index < count; index += 1) {
        const item = items.nth(index);
        const thumb = item.locator("[data-thumb]");
        await expect(thumb).toHaveCount(1);
        const box = await thumb.boundingBox();
        expect(Math.round(box?.width ?? 0)).toBe(size.width);
        expect(Math.round(box?.height ?? 0)).toBe(size.height);
        const parts = await partsOf(item);
        if (!parts.thumb || !parts.title || !parts.date) {
          throw new Error("sem caixa");
        }
        expect(parts.thumb.right).toBeLessThanOrEqual(parts.title.left);
        if (width === 1280) {
          expect(parts.date.right).toBeLessThanOrEqual(parts.thumb.left);
        } else {
          expect(parts.thumb.top).toBeGreaterThanOrEqual(parts.date.bottom - 1);
        }
      }
      const withCover = items
        .filter({ has: page.locator(`a[href="${fixtureMd.text[lang].href}"]`) })
        .locator("img[data-thumb]");
      await expect(withCover).toHaveAttribute("alt", "");
    }
    for (const listPath of [
      t.paths.blog,
      t.paths.articles,
      t.paths.tag(fixtureTag),
    ]) {
      await open(page, listPath);
      await expect(page.locator("[data-listing] [data-thumb]")).toHaveCount(0);
    }
  });

  test("hover e foco: fundo sheet e título em accent, sem esmaecer", async ({
    page,
    t,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const listPath of [t.paths.blog]) {
      await test.step(listPath, async () => {
        await open(page, listPath);
        const sheet = await tokenColor(
          page,
          "--color-sheet",
          "background-color",
        );
        const accent = await tokenColor(page, "--color-accent");
        const articles = page.locator("[data-listing] article");
        expect(await articles.count()).toBeGreaterThanOrEqual(2);
        const item = articles.first();
        const link = item.locator("h3 a");
        await expect(item).not.toHaveCSS("background-color", sheet);
        await item.hover();
        await expect(item).toHaveCSS("background-color", sheet);
        await expect(link).toHaveCSS("color", accent);
        await expect(link).toHaveCSS("text-decoration-line", "none");
        const opacities = await articles.evaluateAll((nodes) =>
          nodes.map((node) => getComputedStyle(node).opacity),
        );
        expect(opacities.every((value) => value === "1")).toBe(true);
        await page.mouse.move(0, 0);
        await expect(item).not.toHaveCSS("background-color", sheet);
        await link.focus();
        await expect(item).toHaveCSS("background-color", sheet);
        await expect(link).toHaveCSS("color", accent);
        await link.blur();
      });
    }
  });

  test("movimento reduzido tira a transição", async ({ page, t }) => {
    await open(page, t.paths.blog);
    const item = page.locator("[data-listing] article").first();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(item).toHaveCSS("transition-duration", "0s");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(item).not.toHaveCSS("transition-duration", "0s");
  });

  test("os votos e o NOVO não movem a lista", async ({ page, t, lang }) => {
    for (const width of WIDTHS) {
      for (const listPath of [t.paths.blog, t.paths.prototypes]) {
        await test.step(`${listPath} ${width}px`, async () => {
          await page.unrouteAll({ behavior: "ignoreErrors" });
          let release = () => {};
          const gate = new Promise<void>((resolve) => {
            release = resolve;
          });
          let opened = false;
          await page.route("**/api/votes", async (route) => {
            if (!opened) await gate;
            await route.fulfill(
              fulfillVotes({ votes: { [fixtureMd.slug]: 120 } }),
            );
          });
          await page.setViewportSize({ width, height: 800 });
          await open(page, listPath);
          await page.evaluate(() => document.fonts.ready);
          const items = page.locator("[data-listing] article");
          const tops = () =>
            items.evaluateAll((nodes) =>
              nodes.map((node) => {
                const rect = node.getBoundingClientRect();
                return { top: rect.top, height: rect.height };
              }),
            );
          const before = await tops();
          opened = true;
          release();
          await expect(
            page.locator(
              `[data-listing] article:has(a[href="${fixtureMd.text[lang].href}"]) [data-vote-value]`,
            ),
          ).toHaveText("120");
          const after = await tops();
          expect(after.length).toBe(before.length);
          for (let index = 0; index < after.length; index += 1) {
            const a = before[index];
            const b = after[index];
            if (!a || !b) continue;
            expect(Math.abs(a.top - b.top)).toBeLessThan(
              PIXELS_TO_SIGNIFICANCE,
            );
            expect(Math.abs(a.height - b.height)).toBeLessThan(
              PIXELS_TO_SIGNIFICANCE,
            );
          }
        });
      }
    }
  });
});

// /mais-votados/ (T-176, RF-02 e RF-25): sob `/ RANKING` e a linha que
// explica a ordem, o item do ranking em três colunas, nas duas larguras: a
// posição (o empate divide a posição, e a seguinte pula), o título com a
// descrição e a linha da data e do tempo, e os votos em destaque, em tinta.
test.describe("/mais-votados/ [RF-02, RF-25]", BILINGUAL, () => {
  // md 4; sem-titulos (2099) e mdx (2000) empatam com 2; formulas 1.
  const rankingVotes = {
    [fixtureMd.slug]: 4,
    [fixtureSemTitulos.slug]: 2,
    [fixtureMdx.slug]: 2,
    [fixtureFormulas.slug]: 1,
  };

  test.beforeEach(async ({ page }) => {
    await page.route("**/api/votes", (route) =>
      route.fulfill(fulfillVotes({ votes: rankingVotes })),
    );
    // As fixtures de 2000 seriam NOVO nesta data; o ranking não tem NOVO.
    await page.clock.setFixedTime(new Date("2000-01-05T12:00:00Z"));
  });

  test("/ RANKING e a posição com empate", async ({ page, t, lang }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await open(page, t.paths.mostVoted);
    const items = page.locator("[data-ranking] article");
    await expect(items).toHaveCount(4);
    const section = page.locator("[data-list-section]");
    // A frase da ordem fica na lateral (lists.spec).
    await expect(section.locator("h2")).toHaveText(t.lists.ranking);
    await expect(items.locator("[data-rank-position]")).toHaveText([
      "1",
      "2",
      "2",
      "4",
    ]);
    await expect(items.first().locator("h3 a")).toHaveAttribute(
      "href",
      fixtureMd.text[lang].href,
    );
    await expect(items.nth(1).locator("h3 a")).toHaveAttribute(
      "href",
      fixtureSemTitulos.text[lang].href,
    );
    await expect(items.locator("[data-thumb]")).toHaveCount(0);
    await expect(items.locator("[data-novo]")).toHaveCount(0);
    const first = items.first();
    await expect(first.locator("time")).toHaveText("02.jan.2000");
    await expect(first.locator("[data-description]")).toHaveText(
      fixtureMd.text[lang].description,
    );
    await expect(first.locator("[data-reading]")).toContainText(
      t.reading.shownStart,
    );
    await expect(first.locator("[data-vote-value]")).toHaveText("4");
    await expect(first.locator("[data-vote-word]")).toHaveText(t.votes.many);
    await expect(items.nth(3).locator("[data-vote-word]")).toHaveText(
      t.votes.one,
    );
    await expect(first.locator("[data-vote-word]")).toHaveCSS(
      "text-transform",
      "uppercase",
    );
    // Contagem em tinta e a palavra em lápis (BRAND §4: sem cor de destaque).
    await expect(first.locator("[data-vote-value]")).toHaveCSS(
      "color",
      await tokenColor(page, "--color-ink"),
    );
    await expect(first.locator("[data-vote-word]")).toHaveCSS(
      "color",
      await tokenColor(page, "--color-pencil"),
    );
    const h1 = await page.locator("h1").boundingBox();
    const list = await page.locator("[data-top-voted]").boundingBox();
    if (!h1 || !list) throw new Error("sem caixa");
    expect(h1.x + h1.width).toBeLessThanOrEqual(list.x);
  });

  test("três colunas nas duas larguras, a data abaixo da descrição", async ({
    page,
    t,
  }) => {
    for (const width of WIDTHS) {
      await test.step(`${width}px`, async () => {
        await page.setViewportSize({ width, height: 900 });
        await open(page, t.paths.mostVoted);
        const items = page.locator("[data-ranking] article");
        await expect(items).toHaveCount(4);
        for (let index = 0; index < 4; index += 1) {
          const parts = await partsOf(items.nth(index));
          const label = `${width}px #${index} ${JSON.stringify(parts)}`;
          const { position, title, description, date, votes } = parts;
          if (!position || !title || !description || !date || !votes)
            throw new Error(label);
          expect(position.right, label).toBeLessThanOrEqual(title.left);
          expect(title.right, label).toBeLessThanOrEqual(votes.left);
          expect(description.right, label).toBeLessThanOrEqual(votes.left);
          expect(date.top, label).toBeGreaterThanOrEqual(
            description.bottom - 1,
          );
          expect(Math.abs(date.left - title.left), label).toBeLessThan(
            PIXELS_TO_SIGNIFICANCE,
          );
          // A posição e os votos ficam na altura do bloco do texto.
          expect(position.top, label).toBeGreaterThanOrEqual(title.top - 1);
          expect(position.bottom, label).toBeLessThanOrEqual(date.bottom + 1);
          expect(votes.top, label).toBeGreaterThanOrEqual(title.top - 1);
          expect(votes.bottom, label).toBeLessThanOrEqual(date.bottom + 1);
        }
      });
    }
  });
});
