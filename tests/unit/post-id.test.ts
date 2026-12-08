import { describe, expect, it } from "vitest";
import { postIdFromEntry } from "../../src/lib/post-id";

const segmentsError = (entry: string) =>
  `Entrada de post inválida: "${entry}" precisa ter exatamente dois segmentos (pasta/index.md, pasta/index.mdx ou, na tradução, pasta/index.en.md e pasta/index.en.mdx).`;

describe("postIdFromEntry", () => {
  it.each([
    "minha-pasta/index.mdx",
    "minha-pasta/index.md",
    "minha-pasta/index.en.mdx",
    "minha-pasta/index.en.md",
  ])("devolve o nome da pasta de %s", (entry) => {
    expect(postIdFromEntry(entry)).toBe("minha-pasta");
  });

  it("rejeita entry com um segmento", () => {
    expect(() => postIdFromEntry("index.mdx")).toThrow(
      segmentsError("index.mdx"),
    );
  });

  it("rejeita entry com mais de dois segmentos", () => {
    expect(() => postIdFromEntry("a/b/index.en.mdx")).toThrow(
      segmentsError("a/b/index.en.mdx"),
    );
  });

  it("rejeita nome de pasta fora do padrão", () => {
    expect(() => postIdFromEntry("Minha_Pasta/index.mdx")).toThrow(
      'Nome de pasta inválido: "Minha_Pasta" em "Minha_Pasta/index.mdx" precisa casar com ^[a-z0-9-]+$.',
    );
  });
});
