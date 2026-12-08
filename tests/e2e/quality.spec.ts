import { createRequire } from "node:module";

import { expect, test, type Page } from "@playwright/test";

import type { PostTraits } from "../../scripts/lib/lighthouse-sample";
import { fixtureFormulas, fixtureMdx } from "./fixtures";
import {
  englishPages,
  englishPosts,
  pagesForTheme,
  publishedPosts,
} from "./published-posts";
import { blockGiscus } from "./giscus";
import { applyTheme, expectNoSeriousAxe, open } from "./page-helpers";

// O widget de giscus.app não entra nestes testes (RF-19, T-28).
test.beforeEach(async ({ page }) => {
  await blockGiscus(page);
});

const loadConfig = createRequire(import.meta.url);
const lighthouseConfig = "../../lighthouserc.cjs";

type LighthouseConfig = {
  ci: {
    collect: {
      url: string[];
      numberOfRuns: number;
      staticDistDir: string;
    };
    assert: {
      assertions: unknown;
    };
  };
};

// A amostra vem pelo mesmo require() do lighthouserc.cjs, e não por import:
// o import passa o .ts pelo transform do Playwright, e o require() do config
// passa a receber o módulo como CommonJS e falha no `export`.
const { lighthouseSample, postTraits } = loadConfig(
  "../../scripts/lib/lighthouse-sample.ts",
) as typeof import("../../scripts/lib/lighthouse-sample");

function loadLighthouseConfig() {
  const resolved = loadConfig.resolve(lighthouseConfig);
  delete loadConfig.cache[resolved];
  return loadConfig(lighthouseConfig) as LighthouseConfig;
}

const lighthouseEnvNames = [
  "LIGHTHOUSE_SCOPE",
  "LIGHTHOUSE_DIST",
  "LIGHTHOUSE_MODE",
  "LIGHTHOUSE_POSTS",
] as const;

type LighthouseEnv = Partial<
  Record<(typeof lighthouseEnvNames)[number], string>
>;

function withLighthouseEnv<T>(env: LighthouseEnv, run: () => T): T {
  const previous = lighthouseEnvNames.map(
    (name) => [name, process.env[name]] as const,
  );
  try {
    for (const name of lighthouseEnvNames) {
      const value = env[name];
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
    return run();
  } finally {
    for (const [name, value] of previous) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
}

function pathnameOf(url: string) {
  return new URL(url).pathname;
}

// Chrome conta o ponto se ele muda pelo menos 3 px (https://wicg.github.io/layout-instability).
const PIXELS_TO_SIGNIFICANCE = 3;

type VisibleBox = {
  index: number;
  tag: string;
  classes: string;
  top: number;
};

function holdsAstroWoff2(url: URL) {
  return url.pathname.startsWith("/_astro/") && url.pathname.endsWith(".woff2");
}

function clsAttachmentName(path: string) {
  const slug =
    path === "/" ? "home" : path.split("/").filter(Boolean).join("-");
  return `cls-${slug}.json`;
}

async function h1OffsetHeight(page: Page) {
  return page
    .locator("h1")
    .first()
    .evaluate((element) => (element as HTMLElement).offsetHeight);
}

async function visibleBoxes(page: Page) {
  return page.evaluate(() => {
    const elements = [...document.querySelectorAll("body *")];
    const boxes: VisibleBox[] = [];
    for (let index = 0; index < elements.length; index += 1) {
      const element = elements[index];
      if (!element) continue;
      const rect = element.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      if (!(rect.bottom > 0 && rect.top < innerHeight)) continue;
      boxes.push({
        index,
        tag: element.tagName,
        classes: element.getAttribute("class") ?? "",
        top: rect.top,
      });
    }
    return { total: elements.length, boxes };
  });
}

async function topsAt(page: Page, indexes: number[]) {
  return page.evaluate((indexes) => {
    const elements = [...document.querySelectorAll("body *")];
    return {
      total: elements.length,
      tops: indexes.map((index) => {
        const element = elements[index];
        return element ? element.getBoundingClientRect().top : null;
      }),
      fallbackFaces: [...document.fonts]
        .filter((face) => face.family.includes("fallback:"))
        .map((face) => ({ family: face.family, status: face.status })),
    };
  }, indexes);
}

test.describe("qualidade por post [RNF-01, RNF-04, RNF-14]", () => {
  test("no modo all, a lista do Lighthouse é a home e cada post publicado", async ({
    page,
  }) => {
    const plain = withLighthouseEnv({}, loadLighthouseConfig);
    const config = withLighthouseEnv(
      { LIGHTHOUSE_MODE: "all", LIGHTHOUSE_POSTS: fixtureMdx.slug },
      loadLighthouseConfig,
    );
    const posts = await publishedPosts(page);
    const english = await englishPosts(page);
    const fromConfig = config.ci.collect.url.map(pathnameOf);
    const fromSite = [
      "/",
      "/en/",
      ...posts.map((post) => post.href),
      ...english,
    ];

    // As duas homes, os posts em pt-BR e os traduzidos (T-189).
    expect([...fromConfig].sort()).toEqual([...fromSite].sort());
    expect(fromConfig.slice(0, 2)).toEqual(["/", "/en/"]);
    const ptBr = fromConfig.filter((href) => href.startsWith("/blog/"));
    expect(ptBr).toEqual([...ptBr].sort());
    expect(english.length).toBeGreaterThan(0);
    expect(config.ci.collect.numberOfRuns).toBe(5);
    expect(config.ci.collect.staticDistDir).toBe("./dist");
    expect(config.ci.assert.assertions).toEqual(plain.ci.assert.assertions);
  });

  test("no modo sample, a lista do Lighthouse é a home e um post por traço", async ({
    page,
  }) => {
    const plain = withLighthouseEnv({}, loadLighthouseConfig);
    const config = withLighthouseEnv(
      { LIGHTHOUSE_MODE: "sample", LIGHTHOUSE_POSTS: fixtureMdx.slug },
      loadLighthouseConfig,
    );
    // Sem a variável, o modo é sample, e o LIGHTHOUSE_POSTS não muda a amostra.
    expect(config.ci.collect.url).toEqual(plain.ci.collect.url);
    expect(config.ci.collect.numberOfRuns).toBe(5);
    expect(config.ci.collect.staticDistDir).toBe("./dist");

    const posts = await publishedPosts(page);
    const measured: PostTraits[] = [];
    for (const post of posts) {
      const response = await page.request.get(post.href);
      expect(response.status()).toBe(200);
      measured.push({
        slug: post.href.slice("/blog/".length, -1),
        traits: postTraits(await response.text()),
      });
    }

    const fromConfig = config.ci.collect.url.map(pathnameOf);
    const sampled = fromConfig.filter((href) => href.startsWith("/blog/"));
    const sampledEnglish = fromConfig.filter((href) =>
      href.startsWith("/en/blog/"),
    );
    expect(fromConfig.slice(0, 2)).toEqual(["/", "/en/"]);
    expect(fromConfig).toEqual(["/", "/en/", ...sampled, ...sampledEnglish]);
    // A amostra em inglês é a mesma, nos posts que têm tradução (T-189): até
    // 10 URLs, ~10 min no job.
    const english = new Set(await englishPosts(page));
    expect(sampledEnglish).toEqual(
      sampled.map((href) => `/en${href}`).filter((href) => english.has(href)),
    );
    expect(fromConfig.length).toBeLessThanOrEqual(10);
    expect(sampled).toEqual([...new Set(sampled)].sort());
    expect(sampled.length).toBeGreaterThan(0);
    expect(sampled.length).toBeLessThanOrEqual(4);
    expect(posts.map((post) => post.href)).toEqual(
      expect.arrayContaining(sampled),
    );

    // Cada traço presente no site tem na lista um post com a maior contagem
    // dele; o empate não importa aqui (o teste unitário cobre).
    const inSample = measured.filter((post) =>
      sampled.includes(`/blog/${post.slug}/`),
    );
    for (const trait of ["math", "figures", "notebook", "bytes"] as const) {
      const max = Math.max(...measured.map((post) => post.traits[trait]));
      if (max === 0) continue;
      expect(
        inSample.some((post) => post.traits[trait] === max),
        `${trait}: nenhum post da amostra tem ${max}`,
      ).toBe(true);
    }

    // O config lê o dist/ do disco; a lista bate com a amostra sobre o HTML
    // que o site serve, ou seja, sobre todos os posts publicados.
    expect(sampled).toEqual(
      lighthouseSample(measured)
        .map(({ slug }) => `/blog/${slug}/`)
        .sort(),
    );
  });

  test("no modo posts, a lista do Lighthouse é a home e os posts tocados", async ({
    page,
  }) => {
    const posts = await publishedPosts(page);
    const href = fixtureMdx.href;
    const slug = href.slice("/blog/".length, -1);
    expect(posts.map((post) => post.href)).toContain(href);
    const plain = withLighthouseEnv({}, loadLighthouseConfig);

    const one = withLighthouseEnv(
      { LIGHTHOUSE_MODE: "posts", LIGHTHOUSE_POSTS: slug },
      loadLighthouseConfig,
    );
    // O post tocado nos dois idiomas, com as duas homes (T-189).
    expect(one.ci.collect.url.map(pathnameOf)).toEqual([
      "/",
      "/en/",
      href,
      `/en${href}`,
    ]);
    expect(one.ci.collect.numberOfRuns).toBe(5);
    expect(one.ci.collect.staticDistDir).toBe("./dist");
    expect(one.ci.assert.assertions).toEqual(plain.ci.assert.assertions);

    const missing = withLighthouseEnv(
      { LIGHTHOUSE_MODE: "posts", LIGHTHOUSE_POSTS: "post-que-nao-existe" },
      loadLighthouseConfig,
    );
    expect(missing.ci.collect.url.map(pathnameOf)).toEqual(["/", "/en/"]);

    const empty = withLighthouseEnv(
      { LIGHTHOUSE_MODE: "posts", LIGHTHOUSE_POSTS: "" },
      loadLighthouseConfig,
    );
    expect(empty.ci.collect.url.map(pathnameOf)).toEqual(["/", "/en/"]);

    // `full` é o nome antigo do sample (T-137): reprova, e não vira o padrão.
    for (const mode of ["xyz", "full"]) {
      expect(() =>
        withLighthouseEnv({ LIGHTHOUSE_MODE: mode }, loadLighthouseConfig),
      ).toThrow(/LIGHTHOUSE_MODE/);
    }
  });

  test("a lista do Lighthouse no escopo fixtures é cada post fixture", async ({
    page,
  }) => {
    const plain = withLighthouseEnv({}, loadLighthouseConfig);
    const config = withLighthouseEnv(
      { LIGHTHOUSE_SCOPE: "fixtures", LIGHTHOUSE_DIST: "dist" },
      loadLighthouseConfig,
    );
    const posts = await publishedPosts(page);
    const fixtures = posts
      .map((post) => post.href)
      .filter((href) => href.startsWith("/blog/fixture-"))
      .sort();
    // E as fixtures traduzidas, em /en/ (T-189).
    const english = (await englishPosts(page))
      .filter((href) => href.startsWith("/en/blog/fixture-"))
      .sort();
    expect(english.length).toBeGreaterThan(0);
    const fromConfig = config.ci.collect.url.map(pathnameOf);

    expect(fromConfig).toEqual([...fixtures, ...english]);
    expect(fromConfig).not.toContain("/");
    expect(config.ci.collect.numberOfRuns).toBe(5);
    expect(config.ci.collect.staticDistDir).toBe("./dist");
    expect(config.ci.assert.assertions).toEqual(plain.ci.assert.assertions);
  });

  // Uma abertura por página, o axe no claro e depois no escuro, que troca a
  // paleta e o código para --shiki-dark.
  test("axe sem violações serious nem critical em cada página publicada, nos dois idiomas e nos dois temas", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const paths = [
      ...(await pagesForTheme(page)),
      ...(await englishPages(page)),
    ];
    test.setTimeout(60_000 + paths.length * 45_000);

    for (const path of paths) {
      await test.step(path, async () => {
        await open(page, path);
        await expectNoSeriousAxe(page);
        await applyTheme(page, "dark");
        await expectNoSeriousAxe(page);
      });
    }
  });

  test.describe("CLS com a fonte web atrasada [RNF-01]", () => {
    test.use({
      viewport: { width: 412, height: 823 },
      deviceScaleFactor: 1.75,
      isMobile: true,
    });

    test("nenhum elemento visível muda de posição vertical quando as fontes chegam", async ({
      page,
    }, testInfo) => {
      const posts = await publishedPosts(page);
      const paths = ["/", ...posts.map((post) => post.href)];

      let gateOpen = false;
      const held: Array<{ resume: () => void }> = [];

      await page.route(holdsAstroWoff2, async (route) => {
        if (gateOpen) {
          await route.continue();
          return;
        }
        await new Promise<void>((resolve) => {
          held.push({ resume: resolve });
        });
        try {
          await route.continue();
        } catch {
          // A navegação cancelou o pedido.
        }
      });

      const releaseHeld = () => {
        const batch = held.splice(0);
        for (const font of batch) font.resume();
      };
      const closeGate = () => {
        gateOpen = false;
        releaseHeld();
      };
      const openGate = () => {
        gateOpen = true;
        releaseHeld();
      };

      for (const path of paths) {
        await test.step(path, async () => {
          closeGate();
          const response = await page.goto(path, {
            waitUntil: "domcontentloaded",
          });
          expect(response?.status()).toBe(200);
          await page.waitForFunction(
            () =>
              performance.getEntriesByName("first-contentful-paint").length > 0,
          );

          const heldWoff2 = held.length;
          expect.soft(heldWoff2, `${path} .woff2 presos`).toBeGreaterThan(0);
          const h1Before = await h1OffsetHeight(page);
          const before = await visibleBoxes(page);

          openGate();
          await page.evaluate(() => document.fonts.ready);
          await page.evaluate(
            () =>
              new Promise<void>((resolve) => {
                requestAnimationFrame(() => {
                  requestAnimationFrame(() => resolve());
                });
              }),
          );

          const h1After = await h1OffsetHeight(page);
          const after = await topsAt(
            page,
            before.boxes.map((box) => box.index),
          );
          expect.soft(after.total, `${path} body *`).toBe(before.total);

          const deltas = [];
          for (let index = 0; index < before.boxes.length; index += 1) {
            const box = before.boxes[index];
            const topAfter = after.tops[index];
            if (!box || typeof topAfter !== "number" || topAfter === box.top) {
              continue;
            }
            deltas.push({
              tag: box.tag,
              classes: box.classes,
              topBefore: box.top,
              topAfter,
              delta: topAfter - box.top,
            });
          }
          const moved = deltas.filter(
            (entry) => Math.abs(entry.delta) >= PIXELS_TO_SIGNIFICANCE,
          );

          await testInfo.attach(clsAttachmentName(path), {
            body: JSON.stringify(
              {
                path,
                heldWoff2,
                h1Before,
                h1After,
                fallbackFaces: after.fallbackFaces,
                deltas,
                moved,
              },
              null,
              2,
            ),
            contentType: "application/json",
          });
          expect.soft(moved, `${path} movidos`).toEqual([]);
        });
      }
    });

    test("a fixture-mdx mostra KaTeX inline e display, \\sum inline, \\mathbf e \\mathbb no primeiro viewport", async ({
      page,
    }) => {
      const response = await page.goto(fixtureMdx.href);
      expect(response?.status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);

      const counts = await page.evaluate(() => {
        const inFirstViewport = (element: Element) =>
          element.getBoundingClientRect().top < 823;
        const inline = (selector: string) =>
          [...document.querySelectorAll(selector)].filter(
            (element) =>
              element.closest(".katex-display") === null &&
              inFirstViewport(element),
          ).length;
        return {
          inline: inline(".katex"),
          display: [...document.querySelectorAll(".katex-display")].filter(
            inFirstViewport,
          ).length,
          size1: inline(".katex .op-symbol.small-op"),
          mathbf: inline(".katex .mathbf"),
          mathbb: inline(".katex .mathbb"),
        };
      });

      expect
        .soft(counts.inline, "katex fora de katex-display")
        .toBeGreaterThan(0);
      expect.soft(counts.display, "katex-display").toBeGreaterThan(0);
      expect
        .soft(counts.size1, "KaTeX_Size1 (\\sum inline)")
        .toBeGreaterThan(0);
      expect
        .soft(counts.mathbf, "KaTeX_Main-Bold (\\mathbf)")
        .toBeGreaterThan(0);
      expect.soft(counts.mathbb, "KaTeX_AMS (\\mathbb)").toBeGreaterThan(0);
    });

    test("a fixture-formulas mostra ênfase, negrito e código no primeiro viewport", async ({
      page,
    }) => {
      const response = await page.goto(fixtureFormulas.href);
      expect(response?.status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);

      const counts = await page.evaluate(() => {
        const inFirstViewport = (element: Element) =>
          element.getBoundingClientRect().top < 823;
        const count = (selector: string) =>
          [
            ...document.querySelectorAll(
              `.prose > p:first-of-type ${selector}`,
            ),
          ].filter(inFirstViewport).length;
        return {
          em: count("em"),
          strong: count("strong"),
          code: count("code"),
        };
      });

      expect.soft(counts.em, "em").toBeGreaterThan(0);
      expect.soft(counts.strong, "strong").toBeGreaterThan(0);
      expect.soft(counts.code, "code").toBeGreaterThan(0);
    });
  });
});
