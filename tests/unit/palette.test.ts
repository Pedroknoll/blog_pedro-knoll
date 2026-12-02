import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { OG_COLORS } from "../../src/assets/brand/og-ficha";

const css = readFileSync(
  fileURLToPath(new URL("../../src/styles/global.css", import.meta.url)),
  "utf8",
  // Só os comentários que abrem a linha: o "/*" do glob do @source não conta.
).replace(/^\s*\/\*[\s\S]*?\*\//gm, "");

const NEUTRALS = ["surface", "sheet", "ink", "muted", "pencil", "line"];

function normalize(value: string): string {
  return value.replace(/\s+/g, "").toLowerCase();
}

// As variáveis --color-* do bloco aberto pelo seletor exato, até o primeiro "}".
function colorsOf(selector: string): Record<string, string> {
  const blocks = [...css.matchAll(/([^{};]+)\{([^{}]*)\}/g)].filter(
    ([, head]) => head.trim() === selector,
  );
  expect(blocks, `um bloco para ${selector}`).toHaveLength(1);
  const colors: Record<string, string> = {};
  for (const [, name, value] of blocks[0][2].matchAll(
    /--color-([a-z-]+):\s*([^;]+);/g,
  )) {
    colors[name] = normalize(value);
  }
  return colors;
}

function pick(
  colors: Record<string, string>,
  names: string[],
): Record<string, string> {
  return Object.fromEntries(names.map((name) => [name, colors[name]]));
}

const light = colorsOf("@theme static");
const dark = colorsOf(':root[data-theme="dark"]');

describe("paleta: cópias iguais à fonte [RF-16, RF-17]", () => {
  it("o OG_COLORS repete o tema claro do @theme", () => {
    for (const [key, value] of Object.entries(OG_COLORS)) {
      const token = key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
      expect(light[token], `--color-${token} existe`).toBeDefined();
      expect(normalize(value), `OG_COLORS.${key}`).toBe(light[token]);
    }
  });

  it("o .palette-inverse do tema claro tem os neutros do escuro", () => {
    expect(colorsOf(".palette-inverse")).toEqual(pick(dark, NEUTRALS));
  });

  it("o .palette-inverse do tema escuro tem os neutros do claro", () => {
    expect(colorsOf(':root[data-theme="dark"] .palette-inverse')).toEqual(
      pick(light, NEUTRALS),
    );
    expect(
      colorsOf(':root:not([data-theme="light"]) .palette-inverse'),
    ).toEqual(pick(light, NEUTRALS));
  });
});
