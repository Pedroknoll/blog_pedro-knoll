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

describe("headerLinks em inglês", () => {
  it("leva às rotas /en/, com os rótulos em inglês", () => {
    expect(
      headerLinks(
        [{ data: { kind: "prototype" } }, { data: { kind: "article" } }],
        "en",
      ),
    ).toEqual([
      { href: "/en/start-here/", label: "Start here" },
      { href: "/en/articles/", label: "Articles" },
      { href: "/en/prototypes/", label: "Prototypes" },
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
