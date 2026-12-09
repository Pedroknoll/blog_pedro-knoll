import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// A ilustração da 404 tem um SVG por idioma (BRAND §3): o desenho é o mesmo,
// e só as duas notas à margem mudam (BRAND §10).
function svg(name: string): string {
  return readFileSync(
    fileURLToPath(new URL(`../../src/assets/brand/${name}`, import.meta.url)),
    "utf8",
  );
}

const NOTES = {
  "pt-br": ["estava aqui", "nó não encontrado"],
  en: ["was here", "node not found"],
};

const SVGS = {
  "pt-br": svg("pklog-simbolo-404.svg"),
  en: svg("pklog-simbolo-404-en.svg"),
};

function withoutNotes(source: string, notes: string[]): string {
  return notes.reduce(
    (text, note) => text.replace(`>${note}</text>`, ">NOTA</text>"),
    source,
  );
}

describe("ilustração da 404 [BRAND §3, RF-09]", () => {
  it.each(Object.keys(SVGS) as (keyof typeof SVGS)[])(
    "o SVG em %s tem as duas notas do idioma",
    (locale) => {
      for (const note of NOTES[locale]) {
        expect(SVGS[locale]).toContain(`>${note}</text>`);
      }
    },
  );

  it("os dois SVGs só diferem nas notas", () => {
    expect(withoutNotes(SVGS.en, NOTES.en)).toBe(
      withoutNotes(SVGS["pt-br"], NOTES["pt-br"]),
    );
  });
});
