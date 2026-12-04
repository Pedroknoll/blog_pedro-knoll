import { describe, expect, it } from "vitest";

import { hasCodeBlock, type CodeTree } from "../../src/lib/has-code";

const code = { type: "code", lang: "ts" };

describe("hasCodeBlock", () => {
  it.each<[string, CodeTree[], boolean]>([
    ["código cercado com linguagem", [code], true],
    ["código cercado sem linguagem", [{ type: "code", lang: null }], true],
    [
      "código dentro de blockquote",
      [{ type: "blockquote", children: [code] }],
      true,
    ],
    [
      "código dentro de listItem",
      [{ type: "list", children: [{ type: "listItem", children: [code] }] }],
      true,
    ],
    ["só inlineCode", [{ type: "inlineCode" }], false],
    ["só bloco math", [{ type: "code", lang: "math" }], false],
    ["árvore vazia", [], false],
  ])("%s dá %s", (_name, children, expected) => {
    expect(hasCodeBlock({ type: "root", children })).toBe(expected);
  });
});
