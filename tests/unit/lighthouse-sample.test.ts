import { describe, expect, it } from "vitest";

import {
  type PostTraits,
  lighthouseSample,
  postTraits,
} from "../../scripts/lib/lighthouse-sample";

function post(
  slug: string,
  traits: Partial<PostTraits["traits"]> = {},
): PostTraits {
  return {
    slug,
    traits: { math: 0, figures: 0, notebook: 0, bytes: 1000, ...traits },
  };
}

describe("postTraits [RNF-01]", () => {
  it("conta math pela classe exata, sem as partes internas do KaTeX", () => {
    const html =
      '<span class="katex"><span class="katex-mathml"></span><span class="katex-html"></span></span>' +
      '<span class="katex-display"><span class="katex"></span></span>';
    expect(postTraits(html).math).toBe(2);
  });

  it("conta figuras e links do molab", () => {
    const html =
      '<figure class="a"></figure><figure></figure>' +
      '<a href="https://molab.marimo.io/github/x/blob/main/n.py/wasm">Abrir</a>';
    const traits = postTraits(html);
    expect(traits.figures).toBe(2);
    expect(traits.notebook).toBe(1);
  });

  it("mede o tamanho em bytes UTF-8", () => {
    expect(postTraits("<p>é</p>").bytes).toBe(9);
  });

  it("post sem nada conta zero", () => {
    expect(postTraits("<p>texto</p>")).toMatchObject({
      math: 0,
      figures: 0,
      notebook: 0,
    });
  });
});

describe("lighthouseSample [RNF-01, RNF-14]", () => {
  it("cada traço escolhe o post com a maior contagem", () => {
    const sample = lighthouseSample([
      post("a", { math: 3, bytes: 100 }),
      post("b", { math: 9, bytes: 200 }),
      post("c", { figures: 2, bytes: 300 }),
      post("d", { notebook: 1, bytes: 400 }),
      post("e", { bytes: 500 }),
    ]);
    expect(sample).toEqual([
      { slug: "b", reasons: ["math (9)"] },
      { slug: "c", reasons: ["figuras (2)"] },
      { slug: "d", reasons: ["caderno (1)"] },
      { slug: "e", reasons: ["maior (500 bytes)"] },
    ]);
  });

  it("um post que lidera dois traços sai uma vez só", () => {
    expect(
      lighthouseSample([
        post("a", { math: 1, bytes: 100 }),
        post("b", { math: 5, bytes: 900 }),
      ]),
    ).toEqual([{ slug: "b", reasons: ["math (5)", "maior (900 bytes)"] }]);
  });

  it("traço sem nenhum post não entra", () => {
    expect(lighthouseSample([post("a"), post("b", { bytes: 2000 })])).toEqual([
      { slug: "b", reasons: ["maior (2000 bytes)"] },
    ]);
  });

  it("no empate, vence o slug em ordem alfabética", () => {
    expect(
      lighthouseSample([
        post("z", { math: 4, bytes: 700 }),
        post("m", { math: 4, bytes: 700 }),
      ]),
    ).toEqual([{ slug: "m", reasons: ["math (4)", "maior (700 bytes)"] }]);
  });

  it("sem posts, a amostra sai vazia", () => {
    expect(lighthouseSample([])).toEqual([]);
  });

  it("nunca passa de um post por traço", () => {
    const posts = Array.from({ length: 30 }, (_, i) =>
      post(`p${String(i).padStart(2, "0")}`, {
        math: i % 7,
        figures: i % 5,
        notebook: i % 3,
        bytes: 1000 + i,
      }),
    );
    expect(lighthouseSample(posts).length).toBeLessThanOrEqual(4);
  });
});
