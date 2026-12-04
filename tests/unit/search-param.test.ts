import { describe, expect, it } from "vitest";

import { paramFrom, withParam } from "../../src/lib/search-param";

describe("paramFrom", () => {
  const allowed = ["md", "mdx"];

  it("lê o valor permitido, com ou sem a interrogação", () => {
    expect(paramFrom("?tag=md", "tag", allowed)).toBe("md");
    expect(paramFrom("ordem=antigos&tag=mdx", "tag", allowed)).toBe("mdx");
  });

  it("devolve null para o ausente, o vazio e o não permitido", () => {
    expect(paramFrom("", "tag", allowed)).toBeNull();
    expect(paramFrom("?tag=", "tag", allowed)).toBeNull();
    expect(paramFrom("?tag=math", "tag", allowed)).toBeNull();
  });

  it("decodifica o valor da URL", () => {
    expect(paramFrom("?tag=fine%2Dtuning", "tag", ["fine-tuning"])).toBe(
      "fine-tuning",
    );
  });
});

describe("withParam", () => {
  it("grava um parâmetro e mantém os outros", () => {
    expect(withParam("?tag=md", "ordem", "antigos")).toBe(
      "?tag=md&ordem=antigos",
    );
    expect(withParam("?tag=md&ordem=antigos", "tag", "mdx")).toBe(
      "?tag=mdx&ordem=antigos",
    );
    expect(withParam("", "ordem", "votados")).toBe("?ordem=votados");
  });

  it("tira o parâmetro e a interrogação quando nada sobra", () => {
    expect(withParam("?tag=md&ordem=antigos", "ordem", null)).toBe("?tag=md");
    expect(withParam("?ordem=antigos", "ordem", null)).toBe("");
    expect(withParam("ordem=antigos", "ordem", null)).toBe("");
  });
});
