import { describe, expect, it } from "vitest";

import {
  languageCountErrors,
  pagefindLanguage,
} from "../../src/integrations/pagefind";

function entry(languages: Record<string, number>): unknown {
  return {
    version: "1.6.0",
    languages: Object.fromEntries(
      Object.entries(languages).map(([key, count]) => [
        key,
        { hash: `${key}_0`, wasm: key, page_count: count },
      ]),
    ),
  };
}

describe("pagefindLanguage [RF-15]", () => {
  it("é o <html lang> em minúsculas", () => {
    expect(pagefindLanguage("pt-br")).toBe("pt-br");
    expect(pagefindLanguage("en")).toBe("en");
  });
});

describe("languageCountErrors [RF-15]", () => {
  it("contagens iguais às dos posts passam", () => {
    expect(
      languageCountErrors(entry({ "pt-br": 6, en: 2 }), { "pt-br": 6, en: 2 }),
    ).toEqual([]);
  });

  it("um idioma com página a menos falha citando o idioma", () => {
    const errors = languageCountErrors(entry({ "pt-br": 7, en: 1 }), {
      "pt-br": 6,
      en: 2,
    });
    expect(errors).toHaveLength(2);
    expect(errors.find((error) => error.includes("en:"))).toContain("1");
  });

  it("um idioma a mais falha citando a chave", () => {
    const errors = languageCountErrors(entry({ "pt-br": 6, en: 1, pt: 1 }), {
      "pt-br": 6,
      en: 2,
    });
    expect(errors.some((error) => error.includes('"pt"'))).toBe(true);
  });

  it("idioma sem post e sem índice passa", () => {
    expect(
      languageCountErrors(entry({ "pt-br": 2 }), { "pt-br": 2, en: 0 }),
    ).toEqual([]);
  });

  it("idioma com post e sem índice falha", () => {
    const errors = languageCountErrors(entry({ "pt-br": 8 }), {
      "pt-br": 6,
      en: 2,
    });
    expect(errors.some((error) => error.includes("en:"))).toBe(true);
  });

  it("entrada sem languages falha", () => {
    expect(languageCountErrors({ version: "2.0.0" }, { "pt-br": 1 })).toEqual([
      expect.stringContaining("languages"),
    ]);
  });
});
