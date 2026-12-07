import { describe, expect, it } from "vitest";

import { isPastHeader } from "../../src/lib/share";

describe("isPastHeader", () => {
  it("só é verdade com o cabeçalho fora da tela, acima dela", () => {
    expect(isPastHeader({ isIntersecting: false, top: -400 })).toBe(true);
    expect(isPastHeader({ isIntersecting: true, top: -100 })).toBe(false);
    expect(isPastHeader({ isIntersecting: true, top: 50 })).toBe(false);
    // Abaixo da tela (não acontece no post, mas não conta como passado).
    expect(isPastHeader({ isIntersecting: false, top: 2000 })).toBe(false);
  });
});
