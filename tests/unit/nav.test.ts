import { describe, expect, it } from "vitest";

import { headerLinks, isCurrentPath } from "../../src/lib/nav";

const startHere = { href: "/comece-aqui/", label: "Comece aqui" };

describe("headerLinks", () => {
  it("só artigos dá Artigos", () => {
    expect(headerLinks([{ data: { kind: "article" } }], "pt-br")).toEqual([
      startHere,
      { href: "/artigos/", label: "Artigos" },
    ]);
  });

  it("artigos e protótipos, na ordem de KINDS", () => {
    expect(
      headerLinks(
        [{ data: { kind: "prototype" } }, { data: { kind: "article" } }],
        "pt-br",
      ),
    ).toEqual([
      startHere,
      { href: "/artigos/", label: "Artigos" },
      { href: "/prototipos/", label: "Protótipos" },
    ]);
  });
});

describe("isCurrentPath", () => {
  it("compara os caminhos com a barra final normalizada", () => {
    expect(isCurrentPath("/artigos/", "/artigos/")).toBe(true);
    expect(isCurrentPath("/artigos", "/artigos/")).toBe(true);
    expect(isCurrentPath("/artigos/", "/artigos")).toBe(true);
    expect(isCurrentPath("/", "/")).toBe(true);
    expect(isCurrentPath("/prototipos/", "/artigos/")).toBe(false);
    expect(isCurrentPath("/blog/fixture-md/", "/artigos/")).toBe(false);
    expect(isCurrentPath("/artigos/extra/", "/artigos/")).toBe(false);
  });
});
