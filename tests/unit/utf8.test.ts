import { describe, expect, it } from "vitest";

import { isBinaryPath, utf8Problem } from "../../scripts/lib/utf8";

describe("utf8Problem", () => {
  it.each([
    ["ASCII", [0x61, 0x62, 0x63], null],
    ["UTF-8 com nó", [0x6e, 0xc3, 0xb3, 0x20, 0x6e, 0xc3, 0xa3, 0x6f], null],
    ["arquivo vazio", [], null],
    ["Latin-1 de nó", [0x6e, 0xf3, 0x20, 0x6e, 0xe3, 0x6f], "invalid"],
    ["sequência truncada", [0x61, 0xc3], "invalid"],
    ["BOM seguido de ASCII", [0xef, 0xbb, 0xbf, 0x61], "bom"],
    ["BOM seguido de byte inválido", [0xef, 0xbb, 0xbf, 0xf3], "invalid"],
  ])("%s dá %s", (_name, bytes, expected) => {
    expect(utf8Problem(new Uint8Array(bytes))).toBe(expected);
  });
});

describe("isBinaryPath", () => {
  it.each([
    ["a.png", true],
    ["a.PNG", true],
    ["src/assets/fonts/a.woff2", true],
    ["src/assets/fonts/a.ttf", true],
    ["src/assets/fonts/OFL.txt", false],
    ["a.svg", false],
    ["a.astro", false],
    ["a.ts", false],
  ])("%s dá %s", (path, expected) => {
    expect(isBinaryPath(path)).toBe(expected);
  });
});
