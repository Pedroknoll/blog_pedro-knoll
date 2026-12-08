import { describe, expect, it } from "vitest";

import { distLeaksFixtures } from "../../scripts/lib/no-fixtures";

describe("distLeaksFixtures", () => {
  it("vaza quando existe a pasta blog/fixture-*", () => {
    expect(distLeaksFixtures(["blog/fixture-md"], [])).toBe(true);
    expect(distLeaksFixtures(["blog/fixture-sem-titulos"], [])).toBe(true);
  });

  it("vaza quando existe a pasta en/blog/fixture-* (T-189)", () => {
    expect(distLeaksFixtures(["en/blog/fixture-md"], [])).toBe(true);
    expect(distLeaksFixtures(["en/blog/fixture-md/figs"], [])).toBe(false);
    expect(distLeaksFixtures(["en/blog/2026-10-x"], [])).toBe(false);
  });

  it("vaza quando o texto contém /blog/fixture-", () => {
    expect(distLeaksFixtures([], ['<a href="/blog/fixture-md/">'])).toBe(true);
  });

  it("não vaza num dist só com posts reais", () => {
    expect(
      distLeaksFixtures(
        ["blog/2026-10-por-que-este-blog"],
        ['<a href="/blog/2026-10-por-que-este-blog/">'],
      ),
    ).toBe(false);
  });

  it("não trata pasta aninhada nem menção sem o prefixo como vazamento", () => {
    expect(distLeaksFixtures(["blog/fixture-md/figs"], [])).toBe(false);
    expect(distLeaksFixtures(["blog/fixture"], ["fixture-md"])).toBe(false);
  });
});
