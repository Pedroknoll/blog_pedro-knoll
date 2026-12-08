import { describe, expect, it } from "vitest";

import {
  highlightTitle,
  isSearchShortcut,
  shortcutLabel,
} from "../../src/lib/search";

describe("highlightTitle", () => {
  it("marca a palavra do título que contém o termo", () => {
    expect(highlightTitle("Fixture de Markdown", "fixture", "pt-BR")).toBe(
      "<mark>Fixture</mark> de Markdown",
    );
    expect(highlightTitle("Fixture de Markdown", "Fixtures", "pt-BR")).toBe(
      "<mark>Fixture</mark> de Markdown",
    );
  });

  it("não marca termo curto nem escapa o resto", () => {
    expect(highlightTitle("Fixture sem títulos", "se", "pt-BR")).toBe(
      "Fixture sem títulos",
    );
    expect(highlightTitle("a < b", "fixture", "pt-BR")).toBe("a &lt; b");
  });
});

describe("shortcutLabel", () => {
  it("no Mac e no iOS mostra ⌘K", () => {
    expect(shortcutLabel("MacIntel")).toBe("⌘K");
    expect(shortcutLabel("iPhone")).toBe("⌘K");
    expect(shortcutLabel("iPad")).toBe("⌘K");
  });

  it("nos outros sistemas mostra Ctrl K", () => {
    expect(shortcutLabel("Win32")).toBe("Ctrl K");
    expect(shortcutLabel("Linux x86_64")).toBe("Ctrl K");
  });
});

describe("isSearchShortcut", () => {
  function event(partial: {
    key?: string;
    metaKey?: boolean;
    ctrlKey?: boolean;
    shiftKey?: boolean;
    altKey?: boolean;
    target?: { tagName?: string; isContentEditable?: boolean } | null;
  }) {
    return {
      key: "k",
      metaKey: false,
      ctrlKey: false,
      shiftKey: false,
      altKey: false,
      target: null,
      ...partial,
    };
  }

  it("aceita Meta+K e Ctrl+K", () => {
    expect(isSearchShortcut(event({ metaKey: true }))).toBe(true);
    expect(isSearchShortcut(event({ ctrlKey: true }))).toBe(true);
  });

  it.each([
    ["K sozinho", {}],
    ["Shift+K", { shiftKey: true, metaKey: true, key: "K" }],
    ["input", { metaKey: true, target: { tagName: "INPUT" } }],
    ["textarea", { ctrlKey: true, target: { tagName: "TEXTAREA" } }],
    ["select", { metaKey: true, target: { tagName: "SELECT" } }],
    ["contenteditable", { ctrlKey: true, target: { isContentEditable: true } }],
  ])("recusa %s", (_name, partial) => {
    expect(isSearchShortcut(event(partial))).toBe(false);
  });
});
