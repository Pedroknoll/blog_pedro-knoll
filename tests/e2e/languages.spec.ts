import { expect, test, type Page } from "@playwright/test";

import {
  fixtureFormulas,
  fixtureMd,
  fixtureMdx,
  fixtureTag,
  fixtureTagMath,
} from "./fixtures";
import { blockGiscus } from "./giscus";
import { open } from "./page-helpers";

// Os dois idiomas (P5, ADR-08, SPEC §3 Elementos comuns, T-189). O texto em
// inglês fica escrito aqui, e não lido do dicionário de `src/i18n/` (T-193).

const en = (path: string) => `/en${path}`;

function switcher(page: Page) {
  return page.getByRole("banner").locator("[data-language-switch]");
}

async function expectSwitch(
  page: Page,
  to: "en" | "pt-BR",
  href: string,
): Promise<void> {
  const link = switcher(page);
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute("href", href);
  await expect(link).toHaveAttribute("lang", to);
  await expect(link).toHaveAttribute("hreflang", to);
  if (to === "en") {
    await expect(link).toHaveText("EN");
    await expect(link).toHaveAccessibleName("EN, English");
  } else {
    await expect(link).toHaveText("PT");
    await expect(link).toHaveAccessibleName("PT, Português");
  }
}

async function expectH1(page: Page, name: string): Promise<void> {
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
}

test.beforeEach(async ({ page }) => {
  await blockGiscus(page);
});

// O `hreflang` de cada idioma, com o x-default no pt-BR (RF-12, T-190): só o
// caminho, porque a origem é a do SITE_URL do build.
async function hreflangPaths(page: Page): Promise<[string, string][]> {
  return page
    .locator('link[rel="alternate"][hreflang]')
    .evaluateAll((nodes) =>
      nodes.map((node) => [
        node.getAttribute("hreflang") ?? "",
        new URL(node.getAttribute("href") ?? "").pathname,
      ]),
    );
}

test.describe("Dois idiomas [P5, RF-12, RNF-09]", () => {
  test("post nos dois idiomas: lang, hreflang e seletor", async ({ page }) => {
    const hreflang = [
      ["pt-BR", fixtureMdx.href],
      ["en", en(fixtureMdx.href)],
      ["x-default", fixtureMdx.href],
    ];

    await open(page, fixtureMdx.href);
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    expect(await hreflangPaths(page)).toEqual(hreflang);
    await expectSwitch(page, "en", en(fixtureMdx.href));

    await open(page, en(fixtureMdx.href));
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    expect(await hreflangPaths(page)).toEqual(hreflang);
    await expectSwitch(page, "pt-BR", fixtureMdx.href);
  });

  test("página sem par leva à home do outro idioma", async ({ page }) => {
    // A fixture-formulas ainda não tem index.en.md (T-195), e a tag math só
    // existe nela.
    await open(page, fixtureFormulas.href);
    await expectSwitch(page, "en", "/en/");
    expect(await hreflangPaths(page)).toEqual([]);
    const response = await page.goto(en(fixtureFormulas.href));
    expect(response?.status()).toBe(404);

    await open(page, `/tags/${fixtureTagMath}/`);
    await expectSwitch(page, "en", "/en/");
    expect(await hreflangPaths(page)).toEqual([]);
  });

  test("a 404 não tem hreflang", async ({ page }) => {
    for (const path of ["/404.html", "/en/404.html"]) {
      await page.goto(path);
      expect(await hreflangPaths(page), path).toEqual([]);
      await expect(
        page.locator('meta[property="og:locale:alternate"]'),
        path,
      ).toHaveCount(0);
    }
  });

  test("as páginas fixas e as listas têm par", async ({ page }) => {
    const pairs: [string, string][] = [
      ["/", "/en/"],
      ["/blog/", "/en/blog/"],
      ["/artigos/", "/en/articles/"],
      ["/prototipos/", "/en/prototypes/"],
      ["/mais-votados/", "/en/most-voted/"],
      ["/comece-aqui/", "/en/start-here/"],
      ["/inscricao-confirmada/", "/en/subscription-confirmed/"],
      [`/tags/${fixtureTag}/`, `/en/tags/${fixtureTag}/`],
    ];
    for (const [pt, english] of pairs) {
      await open(page, pt);
      await expectSwitch(page, "en", english);
      await open(page, english);
      await expect(page.locator("html"), english).toHaveAttribute("lang", "en");
      await expectSwitch(page, "pt-BR", pt);
    }
  });

  // A inscrição confirmada tem par desde a T-192 (SPEC §3, seletor): é
  // noindex, mas o hreflang segue a regra da página com par (RF-12).
  test("a inscrição confirmada tem hreflang para o par", async ({ page }) => {
    const [pt, english] = [
      "/inscricao-confirmada/",
      "/en/subscription-confirmed/",
    ];
    for (const path of [pt, english]) {
      await page.goto(path);
      expect(await hreflangPaths(page), path).toEqual([
        ["pt-BR", pt],
        ["en", english],
        ["x-default", pt],
      ]);
      await expect(
        page.locator('meta[property="og:locale:alternate"]'),
        path,
      ).toHaveCount(1);
    }
  });
});

test.describe("Páginas em inglês [RF-01, RF-02, RF-14]", () => {
  test("h1 e header de cada rota", async ({ page }) => {
    const headings: [string, string][] = [
      ["/en/blog/", "Blog"],
      ["/en/articles/", "Articles"],
      ["/en/prototypes/", "Prototypes"],
      ["/en/most-voted/", "Most voted"],
      ["/en/start-here/", "Start here"],
      [`/en/tags/${fixtureTag}/`, `Tag: ${fixtureTag}`],
    ];
    for (const [path, heading] of headings) {
      await open(page, path);
      await expectH1(page, heading);
    }

    await open(page, "/en/", 1280);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Hi, I'm Pedro.",
    );
    const nav = page
      .getByRole("banner")
      .getByRole("navigation", { name: "Main", exact: true });
    const links = nav.getByRole("link");
    await expect(links).toHaveText(["Start here", "Articles", "Prototypes"]);
    await expect(links.nth(0)).toHaveAttribute("href", "/en/start-here/");
    await expect(links.nth(1)).toHaveAttribute("href", "/en/articles/");
    await expect(links.nth(2)).toHaveAttribute("href", "/en/prototypes/");
    await expect(
      page.getByRole("banner").getByRole("link").first(),
    ).toHaveAttribute("href", "/en/");
  });

  test("as listas levam aos posts em inglês", async ({ page }) => {
    await open(page, "/en/blog/");
    const titles = page.getByRole("heading").getByRole("link");
    const hrefs = await titles.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("href")),
    );
    expect(hrefs).toContain(en(fixtureMd.href));
    expect(hrefs).toContain(en(fixtureMdx.href));
    // Só os posts com tradução (a obrigatória é a T-195).
    expect(hrefs).not.toContain(en(fixtureFormulas.href));
    for (const href of hrefs)
      expect(href).toMatch(/^\/en\/blog\/[a-z0-9-]+\/$/);
    await expect(
      page.getByRole("link", { name: "MDX fixture", exact: true }),
    ).toHaveCount(1);
  });

  test("a 404 em inglês", async ({ page }) => {
    // O arquivo que a Cloudflare serve em /en/* (`404-page`); o `astro
    // preview` não escolhe a 404 pelo caminho.
    await open(page, "/en/404.html");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expectH1(page, "This page was torn out of the notebook.");
    const back = page.getByRole("link", { name: "Back to home", exact: true });
    await expect(back).toHaveAttribute("href", "/en/");
    await expectSwitch(page, "pt-BR", "/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex",
    );
  });
});

test.describe("Post em inglês [RF-04, RF-08, RF-09]", () => {
  test("cabeçalho, apêndice e citações", async ({ page }) => {
    await open(page, en(fixtureMd.href));
    await expectH1(page, "Markdown fixture");
    await expect(page.getByText("Prototype", { exact: true })).toHaveCount(1);
    await expect(page.locator("#appendix-a")).toHaveCount(1);
    await expect(page.locator("#citations")).toHaveCount(1);
    await expect(page.locator("#apendice-a")).toHaveCount(0);
    for (const key of fixtureMd.keys) {
      await expect(page.locator(`#cit-${key}`)).toHaveCount(1);
    }
    await expect(
      page.getByRole("heading", { name: "Appendix A · Fixture notes" }),
    ).toHaveCount(1);
    await expect(page.getByRole("link", { name: "Citation 1" })).toHaveCount(1);
    for (const tag of await page
      .getByRole("list", { name: "Tags", exact: true })
      .getByRole("link")
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")))) {
      expect(tag).toMatch(/^\/en\/tags\/[a-z0-9-]+\/$/);
    }
  });

  test("faixa do caderno em inglês, com o mesmo molab", async ({ page }) => {
    await open(page, en(fixtureMdx.href));
    await expect(page.getByText("Article", { exact: true })).toHaveCount(1);
    await expect(
      page.getByText(
        "This notebook runs in your browser and is in Portuguese. Change the parameters and write down what happens.",
        { exact: true },
      ),
    ).toHaveCount(1);
    await expect(
      page.getByText(
        "This notebook runs on a GPU server and is in Portuguese. To run it, you need a molab account; pick the GPU in the Compute panel.",
        { exact: true },
      ),
    ).toHaveCount(1);
    await expect(
      page.getByRole("link", { name: "Open in marimo", exact: true }),
    ).toHaveAttribute("href", `${fixtureMdx.notebook}/wasm`);
    await expect(
      page.getByRole("link", { name: "Open with GPU", exact: true }),
    ).toHaveAttribute("href", fixtureMdx.notebook);
  });

  test("figura de figs/ e island em inglês", async ({ page }) => {
    await open(page, en(fixtureMdx.href));
    const figure = page.locator("figure", {
      has: page.locator('[data-viz="t20-stepper"]'),
    });
    await expect(figure.locator("figcaption")).toContainText(
      "Three steps move the highlight in a 4 × 4 matrix.",
    );
    await expect(figure.locator("figcaption")).toContainText("Figure 3");
    await expect(
      figure.getByRole("button", { name: "Previous", exact: true }),
    ).toHaveCount(1);
    await expect(
      figure.getByRole("button", { name: "Next", exact: true }),
    ).toHaveCount(1);
    const details = page.locator("details", {
      has: page.getByText("View data", { exact: true }),
    });
    await expect(details.first()).toBeAttached();
    await expect(page.getByText("Ver dados", { exact: true })).toHaveCount(0);

    await open(page, fixtureMdx.href);
    const ptFigure = page.locator("figure", {
      has: page.locator('[data-viz="t20-stepper"]'),
    });
    await expect(ptFigure.locator("figcaption")).toContainText(
      "Três passos movem o destaque numa matriz 4 × 4.",
    );
    await expect(
      ptFigure.getByRole("button", { name: "Anterior", exact: true }),
    ).toHaveCount(1);
  });
});
