import type { Page } from "@playwright/test";

import { diskPosts, tagsOf, type DiskPost } from "./disk-posts";
import {
  fixtureFormulas,
  fixtureMd,
  fixtureMdx,
  fixtureSemTitulos,
  fixtureTag,
  fixtureTagMath,
} from "./fixtures";
import { BILINGUAL, expect, test, type Literals } from "./i18n-test";
import {
  expectNoSeriousAxe,
  fulfillVotes,
  hrefOf,
  WIDTHS,
} from "./page-helpers";

const PIXELS = 3;

// `3 de 5 artigos`: o plural segue o total.
function countText(
  t: Literals,
  shown: number,
  total: number,
  noun: { one: string; many: string },
) {
  const word = total === 1 ? noun.one : noun.many;
  return shown === total
    ? `${total} ${word}`
    : `${shown} ${t.lists.of} ${total} ${word}`;
}

async function visibleHrefs(page: Page, list: string) {
  return page
    .locator(`${list} :is(h2, h3) a:visible`)
    .evaluateAll((nodes) => nodes.map((anchor) => anchor.getAttribute("href")));
}

async function optionValues(page: Page, t: Literals) {
  return page
    .getByLabel(t.lists.filterBy)
    .locator("option")
    .evaluateAll((nodes) =>
      nodes.map((node) => (node as HTMLOptionElement).value),
    );
}

async function point(page: Page, selector: string) {
  return page.locator(selector).evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { top: rect.top, left: rect.left };
  });
}

test(
  "o filtro aparece nas quatro listas [RF-02]",
  BILINGUAL,
  async ({ page, t, lang }) => {
    const posts = diskPosts({ lang });
    const articles = posts.filter((post) => post.kind === "article");
    const prototypes = posts.filter((post) => post.kind === "prototype");
    const cases: { path: string; tags: string[] }[] = [
      { path: t.paths.blog, tags: tagsOf(posts) },
      { path: t.paths.articles, tags: tagsOf(articles) },
      { path: t.paths.prototypes, tags: tagsOf(prototypes) },
      { path: t.paths.mostVoted, tags: tagsOf(posts) },
    ];

    for (const item of cases) {
      await test.step(item.path, async () => {
        const response = await page.goto(item.path);
        expect(response?.status()).toBe(200);
        const select = page.getByLabel(t.lists.filterBy);
        await expect(select).toHaveCount(1);
        await expect(select).toHaveCSS("height", "44px");
        await expect(select).toHaveCSS("font-size", "16px");
        await expect(select.locator("option")).toHaveText([
          t.lists.allTags,
          ...item.tags,
        ]);
        await expectNoSeriousAxe(page);
      });
    }

    for (const path of [t.paths.home, t.paths.tag(fixtureTag)]) {
      await page.goto(path);
      await expect(page.getByLabel(t.lists.filterBy)).toHaveCount(0);
    }
  },
);

test(
  "filtrar /blog/ grava a tag e volta ao total [RF-02]",
  BILINGUAL,
  async ({ page, t, lang }) => {
    const posts = diskPosts({ lang });
    const fixtures = posts.filter((post) => post.tags.includes(fixtureTag));
    expect(fixtures).toHaveLength(4);
    await page.goto(t.paths.blog);
    const select = page.getByLabel(t.lists.filterBy);
    await expect(select).toBeEnabled();
    const before = await page.evaluate(() => history.length);
    await select.selectOption(fixtureTag);
    await expect(page).toHaveURL(/\/blog\/\?tag=fixture$/);
    expect(await visibleHrefs(page, "[data-listing]")).toEqual(
      fixtures.map((post) => hrefOf(post.slug, lang)),
    );
    await expect(page.locator("[data-count]")).toHaveText(
      countText(t, fixtures.length, posts.length, t.lists.nouns.post),
    );
    await select.selectOption("");
    await expect(page).toHaveURL(/\/blog\/$/);
    expect(await visibleHrefs(page, "[data-listing]")).toEqual(
      posts.map((post) => hrefOf(post.slug, lang)),
    );
    await expect(page.locator("[data-count]")).toHaveText(
      countText(t, posts.length, posts.length, t.lists.nouns.post),
    );
    expect(await page.evaluate(() => history.length)).toBe(before);
  },
);

test(
  "a contagem de /artigos/ e de /prototipos/ usa o substantivo [RF-02]",
  BILINGUAL,
  async ({ page, t, lang }) => {
    const posts = diskPosts({ lang });
    const articles = posts.filter((post) => post.kind === "article");
    const prototypes = posts.filter((post) => post.kind === "prototype");
    // A tag que deixa parte dos artigos: a `fixture` no pt-BR, que tem
    // artigos de verdade; a `math` no inglês, em que só as fixtures têm
    // tradução até a T-195.
    const articleTag = [fixtureTag, fixtureTagMath].find((tag) => {
      const tagged = articles.filter((post) => post.tags.includes(tag));
      return tagged.length > 0 && tagged.length < articles.length;
    });
    if (!articleTag) throw new Error("nenhuma tag deixa parte dos artigos");
    const withFixture = articles.filter((post) =>
      post.tags.includes(articleTag),
    );
    const prototypesWithFixture = prototypes.filter((post) =>
      post.tags.includes(fixtureTag),
    );
    expect(prototypesWithFixture.length).toBeGreaterThan(0);

    await page.goto(t.paths.articles);
    await expect(page.locator("[data-count]")).toHaveText(
      countText(t, articles.length, articles.length, t.lists.nouns.article),
    );
    await page.getByLabel(t.lists.filterBy).selectOption(articleTag);
    await expect(page.locator("[data-count]")).toHaveText(
      countText(t, withFixture.length, articles.length, t.lists.nouns.article),
    );

    await page.goto(t.paths.prototypes);
    await expect(page.locator("[data-count]")).toHaveText(
      countText(
        t,
        prototypes.length,
        prototypes.length,
        t.lists.nouns.prototype,
      ),
    );
    await page.getByLabel(t.lists.filterBy).selectOption(fixtureTag);
    await expect(page.locator("[data-count]")).toHaveText(
      countText(
        t,
        prototypesWithFixture.length,
        prototypes.length,
        t.lists.nouns.prototype,
      ),
    );
  },
);

test(
  "a URL escolhe a tag e uma tag inválida sai [RF-02]",
  BILINGUAL,
  async ({ page, t, lang }) => {
    const posts = diskPosts({ lang });
    const math = posts.filter((post) => post.tags.includes(fixtureTagMath));
    expect(math.map((post) => post.slug)).toEqual([fixtureFormulas.slug]);

    await page.goto(`${t.paths.blog}?tag=${fixtureTagMath}`);
    await expect(page.getByLabel(t.lists.filterBy)).toHaveValue(fixtureTagMath);
    expect(await visibleHrefs(page, "[data-listing]")).toEqual([
      fixtureFormulas.text[lang].href,
    ]);

    await page.goto(`${t.paths.blog}?tag=nao-existe`);
    await expect(page).toHaveURL(/\/blog\/$/);
    await expect(page.getByLabel(t.lists.filterBy)).toHaveValue("");
    expect(await visibleHrefs(page, "[data-listing]")).toEqual(
      posts.map((post) => hrefOf(post.slug, lang)),
    );
  },
);

test(
  "o filtro de /mais-votados/ usa as tags do ranking [RF-02]",
  BILINGUAL,
  async ({ page, t, lang }) => {
    const posts = diskPosts({ lang });
    const quiet = posts.find((post) => post.tags.includes(fixtureTagMath));
    expect(quiet?.slug).toBe(fixtureFormulas.slug);
    const votes: Record<string, number> = { "slug-desconhecido": 9 };
    for (const post of posts) {
      votes[post.slug] = post.slug === quiet?.slug ? 0 : 1;
    }
    const voted = posts.filter((post) => (votes[post.slug] ?? 0) >= 1);
    const onlyMd = voted.filter((post) => post.tags.includes("md"));
    expect(onlyMd).toHaveLength(1);
    expect(tagsOf(voted)).not.toContain(fixtureTagMath);

    await page.route("**/api/votes", async (route) => {
      await route.fulfill(fulfillVotes({ votes }));
    });
    await page.goto(t.paths.mostVoted);
    const select = page.getByLabel(t.lists.filterBy);
    await expect(select).toBeEnabled();
    const values = await optionValues(page, t);
    expect(values[0]).toBe("");
    expect(values.slice(1)).toEqual(tagsOf(voted));
    expect(values).not.toContain(fixtureTagMath);

    await select.selectOption("md");
    expect(await visibleHrefs(page, "[data-ranking]")).toEqual([
      hrefOf(onlyMd[0]?.slug ?? "", lang),
    ]);
    await expect(page.locator("[data-count]")).toHaveText(
      countText(t, 1, voted.length, t.lists.nouns.post),
    );

    await page.goto(`${t.paths.mostVoted}?tag=${fixtureTagMath}`);
    await expect(page).toHaveURL(new RegExp(`${t.paths.mostVoted}$`));
    await expect(select).toHaveValue("");
    expect(await visibleHrefs(page, "[data-ranking]")).toEqual(
      voted.map((post) => hrefOf(post.slug, lang)),
    );
  },
);

// A posição é a do ranking dentro da tag (T-176): o filtro renumera os itens
// visíveis, com o empate dividindo a posição.
test(
  "o filtro de /mais-votados/ renumera as posições [RF-02, RF-25]",
  BILINGUAL,
  async ({ page, t }) => {
    await page.route("**/api/votes", async (route) => {
      await route.fulfill(
        fulfillVotes({
          votes: {
            [fixtureMd.slug]: 4,
            [fixtureSemTitulos.slug]: 2,
            [fixtureMdx.slug]: 2,
            [fixtureFormulas.slug]: 1,
          },
        }),
      );
    });
    await page.goto(t.paths.mostVoted);
    const select = page.getByLabel(t.lists.filterBy);
    await expect(select).toBeEnabled();
    const positions = page.locator(
      "[data-ranking] li:not([hidden]) [data-rank-position]",
    );
    await expect(positions).toHaveText(["1", "2", "2", "4"]);
    await select.selectOption(fixtureTagMath);
    await expect(positions).toHaveText(["1"]);
    await select.selectOption("mdx");
    await expect(positions).toHaveText(["1"]);
    await select.selectOption("");
    await expect(positions).toHaveText(["1", "2", "2", "4"]);
    await page.goto(`${t.paths.mostVoted}?tag=${fixtureTagMath}`);
    await expect(positions).toHaveText(["1"]);
  },
);

test(
  "sem voto e com a API falhando o select continua desabilitado [RF-02]",
  BILINGUAL,
  async ({ page, t }) => {
    await page.route("**/api/votes", async (route) => {
      await route.fulfill(fulfillVotes({ votes: {} }));
    });
    await page.goto(t.paths.mostVoted);
    const select = page.getByLabel(t.lists.filterBy);
    await expect(page.locator("main")).toContainText(t.lists.noVotes);
    await expect(select).toBeDisabled();
    await expect(select).toHaveCSS("height", "44px");
    expect(await optionValues(page, t)).toContain(fixtureTagMath);
    await expect(page.locator("[data-count]")).toHaveText("");

    await page.unrouteAll({ behavior: "ignoreErrors" });
    await page.route("**/api/votes", async (route) => {
      await route.fulfill(fulfillVotes({ error: "no" }, 500));
    });
    const failed = page.waitForResponse(
      (response) => response.url().includes("/api/votes"),
      { timeout: 5_000 },
    );
    await page.goto(t.paths.mostVoted);
    await failed;
    await expect(page.locator("main")).toContainText(t.lists.rankingNeedsJs);
    await expect(page.getByLabel(t.lists.filterBy)).toBeDisabled();
    await expect(page.locator("[data-count]")).toHaveText("");
  },
);

test.describe("filtro sem JavaScript [RF-02]", BILINGUAL, () => {
  test.use({ javaScriptEnabled: false });

  test("select desabilitado, lista inteira e links de /tags/", async ({
    page,
    t,
    lang,
  }) => {
    const posts = diskPosts({ lang });
    const groups: {
      path: string;
      posts: DiskPost[];
      noun: { one: string; many: string };
    }[] = [
      { path: t.paths.blog, posts, noun: t.lists.nouns.post },
      {
        path: t.paths.articles,
        posts: posts.filter((post) => post.kind === "article"),
        noun: t.lists.nouns.article,
      },
      {
        path: t.paths.prototypes,
        posts: posts.filter((post) => post.kind === "prototype"),
        noun: t.lists.nouns.prototype,
      },
    ];
    for (const group of groups) {
      await test.step(group.path, async () => {
        await page.goto(group.path);
        await expect(page.getByLabel(t.lists.filterBy)).toBeDisabled();
        await expect(page.locator("[data-listing] article")).toHaveCount(
          group.posts.length,
        );
        await expect(page.locator("[data-count]")).toHaveText(
          countText(t, group.posts.length, group.posts.length, group.noun),
        );
        const tags = tagsOf(group.posts);
        expect(tags.length).toBeGreaterThan(0);
        for (const tag of tags) {
          await expect(
            page.locator(`a[href="${t.paths.tag(tag)}"]`),
          ).toHaveCount(1);
        }
        const link = page.locator(`a[href="${t.paths.tag(tags[0] ?? "")}"]`);
        await expect(link).toHaveCSS("font-size", "12px");
        await expect(link).toHaveCSS("min-height", "44px");
        await expect(link).toHaveCSS("text-transform", "uppercase");
      });
    }
  });
});

test(
  "o select e a contagem ficam no lugar [RF-02]",
  BILINGUAL,
  async ({ page, browser, baseURL, t, lang }) => {
    const posts = diskPosts({ lang });
    const votes: Record<string, number> = {};
    for (const post of posts) votes[post.slug] = 1;
    // As listas dividem a lateral: a lista filtrada pela URL e o ranking, que
    // só preenche com o GET, são os casos que mexem nela depois da carga.
    const filtered = `${t.paths.blog}?tag=${fixtureTagMath}`;
    const paths = [filtered, t.paths.mostVoted];

    for (const width of WIDTHS) {
      for (const path of paths) {
        await test.step(`${width}px ${path}`, async () => {
          await page.unrouteAll({ behavior: "ignoreErrors" });
          if (path === t.paths.mostVoted) {
            await page.route("**/api/votes", async (route) => {
              await route.fulfill(fulfillVotes({ votes }));
            });
          }
          await page.setViewportSize({ width, height: 800 });
          await page.goto(path);
          if (path === filtered) {
            await expect(page.getByLabel(t.lists.filterBy)).toHaveValue(
              fixtureTagMath,
            );
          }
          if (path === t.paths.mostVoted) {
            await expect(
              page.locator("[data-ranking] article"),
            ).not.toHaveCount(0);
          }
          await page.evaluate(() => document.fonts.ready);
          const withJs = {
            select: await point(page, "#filtro-tag"),
            count: await point(page, "[data-count]"),
          };

          const plain = await browser.newContext({
            baseURL,
            javaScriptEnabled: false,
            viewport: { width, height: 800 },
          });
          const plainPage = await plain.newPage();
          await plainPage.goto(path);
          await plainPage.evaluate(() => document.fonts.ready);
          const without = {
            select: await point(plainPage, "#filtro-tag"),
            count: await point(plainPage, "[data-count]"),
          };
          await plain.close();

          expect(Math.abs(withJs.select.top - without.select.top)).toBeLessThan(
            PIXELS,
          );
          expect(
            Math.abs(withJs.select.left - without.select.left),
          ).toBeLessThan(PIXELS);
          expect(Math.abs(withJs.count.top - without.count.top)).toBeLessThan(
            PIXELS,
          );
          expect(Math.abs(withJs.count.left - without.count.left)).toBeLessThan(
            PIXELS,
          );
        });
      }
    }
  },
);
