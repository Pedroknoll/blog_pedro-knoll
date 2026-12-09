import { fixtureMd } from "./fixtures";
import { BILINGUAL, expect, test, type Lang, type Literals } from "./i18n-test";
import { isPostPath, pagesForTheme } from "./published-posts";
import { siteTitle } from "./site-literals";
import { open } from "./page-helpers";

// O title e o h1 de cada página estão no seo.spec; o footer, no
// header-footer.spec.
// O nome do teste fica com o caminho do pt-BR; o projeto `en` abre o par.
const LAYOUT_PAGES: [string, (t: Literals, lang: Lang) => string][] = [
  ["/", (t) => t.paths.home],
  [fixtureMd.href, (_, lang) => fixtureMd.text[lang].href],
];

for (const [name, pathOf] of LAYOUT_PAGES) {
  test(
    `layout de ${name} [RNF-04, RNF-05]`,
    BILINGUAL,
    async ({ page, t, lang }) => {
      await open(page, pathOf(t, lang), 1280);
      await expect(page.locator("html")).toHaveAttribute("lang", t.htmlLang);
      await expect(page.locator('meta[name="viewport"]')).toHaveCount(1);
      const banner = page.getByRole("banner");
      await expect(banner).toHaveCount(1);
      await expect(banner.locator("h1")).toHaveCount(0);
      await expect(page.locator("main#conteudo")).toHaveCount(1);
      await expect(page.getByRole("main").locator("h1")).toHaveCount(1);
      await expect(page.getByRole("contentinfo")).toHaveCount(1);
      await expect(
        banner.getByRole("link", { name: siteTitle, exact: true }),
      ).toHaveAttribute("href", t.paths.home);

      // O primeiro Tab foca o link de pular, que só aparece com o foco.
      const skip = page.getByRole("link", {
        name: t.skipToContent,
        exact: true,
      });
      await expect(skip).toHaveCount(1);
      expect((await skip.boundingBox())?.width).toBeLessThanOrEqual(1);
      await page.keyboard.press("Tab");
      await expect(skip).toBeFocused();
      await expect(skip).toHaveAttribute("href", "#conteudo");
      expect((await skip.boundingBox())?.width).toBeGreaterThan(1);

      // Sem rolagem horizontal a 360 px.
      await page.setViewportSize({ width: 360, height: 800 });
      const overflows = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
      );
      expect(overflows).toBe(false);
    },
  );
}

test("home, listas e tags só com o script do item [RNF-02]", async ({
  page,
}) => {
  for (const path of await pagesForTheme(page)) {
    await test.step(path, async () => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);

      const extra = page.locator('script:not([type="application/ld+json"])');
      if (!isPostPath(path)) {
        const executable = page.locator(
          'script:not([type="application/ld+json"]):not([type="application/json"])',
        );
        // Comece aqui, sem lista de leituras (T-198), fica com o tema e a busca;
        // com a lista, soma o script dos itens (`VoteItems`), uma vez só (T-200).
        // As listas inteiras somam o módulo da ordenação (T-133): 3 na página de tag,
        // 4 em /blog/, com o do filtro. O tema (T-24) soma 2 em toda página:
        // o script inline do <head> e o módulo do controle. A inscrição
        // confirmada (T-116) não tem script próprio: só o tema e a busca. A
        // home soma o módulo da newsletter (T-138).
        const scripts: Record<string, number> = {
          "/": 6,
          "/comece-aqui/": 3,
          "/blog/": 6,
          "/inscricao-confirmada/": 3,
        };
        await expect(executable).toHaveCount(
          scripts[path] ?? (path.startsWith("/tags/") ? 5 : 4),
        );
        await expect(
          page.locator('script[type="application/json"]'),
        ).toHaveCount(path === "/" ? 1 : 0);
        return;
      }
      const pres = await page.getByRole("article").locator("pre").count();
      // O post não tem mais o script do título na lateral (T-128). O índice
      // (T-129) soma um módulo no post com 2 h2 ou mais, e o bloco de voto e
      // compartilhar (T-130) soma um em todo post. Os posts relacionados
      // não somam script: o item tem só a data e o título (T-174). O
      // controle de tema (T-24) soma um módulo, e o script inline do tema,
      // um script sem type. Os comentários (T-28) e a newsletter (T-138)
      // somam um módulo cada em todo post.
      const toc = (await page.locator("[data-post-toc]").count()) === 0 ? 0 : 1;
      const modules = (pres === 0 ? 6 : 7) + toc;
      await expect(page.locator('script[type="module"]')).toHaveCount(modules);

      const plain = page.locator("script:not([type])");
      const plainCount =
        1 + ((await page.locator("astro-island").count()) === 0 ? 0 : 2);
      await expect(plain).toHaveCount(plainCount);
      await expect(extra).toHaveCount(modules + plainCount);
      for (let index = 0; index < plainCount; index += 1) {
        await expect(plain.nth(index)).not.toHaveAttribute("src");
      }
    });
  }
});
