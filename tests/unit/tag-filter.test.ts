import { describe, expect, it } from "vitest";

import {
  allLinkName,
  countLabel,
  searchWith,
  selectedTag,
} from "../../src/lib/tag-filter";

const artigos = { one: "artigo", many: "artigos" };
const prototipo = { one: "protótipo", many: "protótipos" };
const posts = { one: "post", many: "posts" };

describe("countLabel", () => {
  it("usa o plural quando a lista inteira tem mais de um", () => {
    expect(countLabel(5, 5, artigos, "pt-br")).toBe("5 artigos");
    expect(countLabel(2, 2, posts, "pt-br")).toBe("2 posts");
  });

  it("usa o singular quando a lista inteira tem um", () => {
    expect(countLabel(1, 1, prototipo, "pt-br")).toBe("1 protótipo");
    expect(countLabel(1, 1, posts, "pt-br")).toBe("1 post");
  });

  it("diz quantos de quantos, no plural do total", () => {
    expect(countLabel(2, 5, artigos, "pt-br")).toBe("2 de 5 artigos");
    expect(countLabel(1, 6, posts, "pt-br")).toBe("1 de 6 posts");
  });
});

describe("allLinkName", () => {
  it("inclui o número no plural", () => {
    expect(
      allLinkName(12, { one: "post recente", many: "posts recentes" }, "pt-br"),
    ).toBe("Todos os 12 posts recentes");
    expect(allLinkName(12, prototipo, "pt-br")).toBe("Todos os 12 protótipos");
    expect(
      allLinkName(12, { one: "mais votado", many: "mais votados" }, "pt-br"),
    ).toBe("Todos os 12 mais votados");
  });

  it("vai para o singular com 1", () => {
    expect(
      allLinkName(1, { one: "post recente", many: "posts recentes" }, "pt-br"),
    ).toBe("O único post recente");
    expect(allLinkName(1, prototipo, "pt-br")).toBe("O único protótipo");
    expect(
      allLinkName(1, { one: "mais votado", many: "mais votados" }, "pt-br"),
    ).toBe("O único mais votado");
  });

  it("mantém o plural com 0", () => {
    expect(
      allLinkName(0, { one: "mais votado", many: "mais votados" }, "pt-br"),
    ).toBe("Todos os 0 mais votados");
  });
});

// A leitura e a escrita da URL estão em search-param.test.ts; aqui, só o nome
// do parâmetro.
describe("selectedTag e searchWith", () => {
  it("leem e gravam o parâmetro tag", () => {
    expect(selectedTag("?ordem=antigos&tag=math", ["math"])).toBe("math");
    expect(selectedTag("?tag=nao-existe", ["math"])).toBeNull();
    expect(searchWith("md", "?ordem=antigos")).toBe("?ordem=antigos&tag=md");
    expect(searchWith(null, "?tag=md")).toBe("");
  });
});
