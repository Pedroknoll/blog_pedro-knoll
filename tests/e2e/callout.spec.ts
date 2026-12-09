import { fixtureMdx } from "./fixtures";
import { BILINGUAL, expect, test, type Literals } from "./i18n-test";
import { firstFamily, variableFamily } from "./page-helpers";

test.use({ deviceScaleFactor: 2 });

const variants = ["note", "caution", "result"] as const;
type Variant = (typeof variants)[number];

const signFor: Record<Variant, string> = {
  note: "//",
  caution: "!",
  result: "=",
};

// A variante pela palavra do rótulo, no idioma da página.
function variantOf(word: string, t: Literals): Variant | undefined {
  return variants.find((variant) => t.callout[variant] === word);
}

const ink = "rgb(42, 33, 24)";
const pencil = "rgb(123, 111, 90)";
const sheet = "rgb(240, 238, 230)";
const clear = "rgba(0, 0, 0, 0)";

const edges = ["top", "right", "bottom", "left"] as const;

test.describe("callout [RF-22]", BILINGUAL, () => {
  test("as três variantes na fixture-mdx", async ({ page, t, lang }) => {
    const posts = [fixtureMdx.text[lang]];
    await page.goto(fixtureMdx.text[lang].href);
    const mono = await variableFamily(page, "--font-plex-mono");
    const seen = new Set<Variant>();

    for (const post of posts) {
      await test.step(post.href, async () => {
        const response = await page.goto(post.href);
        expect(response?.status(), post.href).toBe(200);

        const notes = page.getByRole("article").getByRole("note");
        const count = await notes.count();
        for (let index = 0; index < count; index += 1) {
          const note = notes.nth(index);
          const where = `${post.href} note ${index}`;
          const label = note.locator("p").first();
          const hidden = label.locator("[aria-hidden='true']");
          const wordSpan = label.locator("span:not([aria-hidden])");

          await expect(hidden, where).toHaveCount(1);
          await expect(wordSpan, where).toHaveCount(1);

          const word = ((await wordSpan.textContent()) ?? "")
            .replace(/\s+/g, " ")
            .trim();
          const variant = variantOf(word, t);
          expect(variant, `${where} ${word}`).toBeDefined();
          if (!variant) return;
          seen.add(variant);
          await expect(hidden, where).toHaveText(signFor[variant]);
          await expect(wordSpan, where).toHaveText(word);

          const box = await label.evaluate((el) => {
            const style = getComputedStyle(el);
            return { color: style.color };
          });
          expect(box.color, where).toBe(ink);

          const shape = await note.evaluate((el) => {
            const style = getComputedStyle(el);
            return {
              top: {
                style: style.borderTopStyle,
                width: style.borderTopWidth,
                color: style.borderTopColor,
              },
              right: {
                style: style.borderRightStyle,
                width: style.borderRightWidth,
                color: style.borderRightColor,
              },
              bottom: {
                style: style.borderBottomStyle,
                width: style.borderBottomWidth,
                color: style.borderBottomColor,
              },
              left: {
                style: style.borderLeftStyle,
                width: style.borderLeftWidth,
                color: style.borderLeftColor,
              },
              background: style.backgroundColor,
            };
          });

          if (variant === "note") {
            for (const edge of edges) {
              expect(shape[edge].style, `${where} ${edge}`).toBe("dashed");
              expect(shape[edge].width, `${where} ${edge}`).toBe("1px");
              expect(shape[edge].color, `${where} ${edge}`).toBe(pencil);
            }
            expect(shape.background, where).toBe(clear);
          }

          if (variant === "caution") {
            for (const edge of edges) {
              expect(shape[edge].style, `${where} ${edge}`).toBe("solid");
              expect(shape[edge].width, `${where} ${edge}`).toBe("2px");
              expect(shape[edge].color, `${where} ${edge}`).toBe(ink);
            }
            expect(shape.background, where).toBe(sheet);
            const mark = await hidden.evaluate((el) => {
              const rect = el.getBoundingClientRect();
              const style = getComputedStyle(el);
              return {
                width: rect.width,
                height: rect.height,
                top: style.borderTopWidth,
                right: style.borderRightWidth,
                bottom: style.borderBottomWidth,
                left: style.borderLeftWidth,
                style: style.borderTopStyle,
              };
            });
            expect(mark.width, where).toBe(17);
            expect(mark.height, where).toBe(17);
            expect(mark.style, where).toBe("solid");
            expect(mark.top, where).toBe("2px");
            expect(mark.right, where).toBe("2px");
            expect(mark.bottom, where).toBe("2px");
            expect(mark.left, where).toBe("2px");
          }

          if (variant === "result") {
            expect(shape.top.style, where).toBe("solid");
            expect(shape.bottom.style, where).toBe("solid");
            expect(shape.top.width, where).toBe("2px");
            expect(shape.bottom.width, where).toBe("2px");
            expect(shape.top.color, where).toBe(ink);
            expect(shape.bottom.color, where).toBe(ink);
            expect(shape.left.width, where).toBe("0px");
            expect(shape.right.width, where).toBe("0px");

            const value = await label.evaluate((el) => {
              const next = el.nextElementSibling;
              if (!next) return null;
              const style = getComputedStyle(next);
              return {
                text: (next.textContent ?? "").replace(/\s+/g, " ").trim(),
                fontSize: style.fontSize,
                fontFamily: style.fontFamily,
              };
            });
            expect(value, where).not.toBeNull();
            expect(value?.text, where).not.toBe("");
            expect(value?.fontSize, where).toBe("19px");
            expect(firstFamily(value?.fontFamily ?? ""), where).toBe(mono);
          }
        }
      });
    }

    for (const variant of variants) {
      expect(seen.has(variant), `${t.callout[variant]} ausente`).toBe(true);
    }
  });
});
