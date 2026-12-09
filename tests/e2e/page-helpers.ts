import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page } from "@playwright/test";

import { literals, type Lang } from "./literals";

// Helpers de página dos specs E2E. Helper que mais de um spec usa entra aqui,
// e não numa cópia dentro do spec.

export const WIDTHS = [360, 1280] as const;

// Abre o caminho e exige 200. Com `width`, ajusta antes o viewport.
export async function open(
  page: Page,
  path: string,
  width?: number,
  height = 800,
): Promise<void> {
  if (width !== undefined) await page.setViewportSize({ width, height });
  const response = await page.goto(path);
  expect(response?.status(), path).toBe(200);
}

// Os nomes de uma pilha de `font-family`, sem aspas.
export function familyNames(stack: string): string[] {
  const names: string[] = [];
  let current = "";
  let quote: string | null = null;
  for (const char of stack) {
    if (quote) {
      if (char === quote) quote = null;
      else current += char;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === ",") {
      names.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  if (current.trim()) names.push(current.trim());
  return names;
}

export function firstFamily(stack: string): string {
  return familyNames(stack)[0] ?? "";
}

// A primeira família da variável de fonte do Astro (com o sufixo de hash).
export async function variableFamily(
  page: Page,
  variable: string,
): Promise<string> {
  const value = await page.evaluate((name) => {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(name)
      .trim();
  }, variable);
  expect(value, variable).not.toBe("");
  return firstFamily(value);
}

// A cor calculada de um token, pelo nome inteiro da variável (`--color-ink`).
export async function tokenColor(
  page: Page,
  variable: `--color-${string}`,
  property: "color" | "background-color" = "color",
): Promise<string> {
  return page.evaluate(
    ([name, prop]) => {
      const probe = document.createElement("span");
      probe.style.setProperty(prop, `var(${name})`);
      document.body.append(probe);
      const color = getComputedStyle(probe).getPropertyValue(prop);
      probe.remove();
      return color;
    },
    [variable, property] as const,
  );
}

// Resposta para o `route.fulfill` do GET de /api/votes.
export function fulfillVotes(
  body: unknown,
  status = 200,
): { status: number; contentType: string; body: string } {
  return {
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  };
}

// "2026-10-02" vira "02.out.2026" (e "02.oct.2026" em inglês), a data escrita
// nos itens e nos cards.
export function dateLabel(datetime: string, lang: Lang = "pt-BR"): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datetime);
  const month = match ? literals[lang].months[Number(match[2]) - 1] : undefined;
  if (!match || !month) throw new Error(`data inválida: ${datetime}`);
  return `${match[3]}.${month}.${match[1]}`;
}

// Põe a página no tema escuro sem passar pelo controle (o claro é o padrão).
export async function applyTheme(
  page: Page,
  theme: "light" | "dark",
): Promise<void> {
  if (theme === "light") return;
  await page.evaluate(() => {
    document.documentElement.dataset.theme = "dark";
  });
}

// O axe na página como está, sem violação serious nem critical (RNF-04).
export async function expectNoSeriousAxe(
  page: Page,
  include?: string,
): Promise<void> {
  const builder = new AxeBuilder({ page });
  if (include) builder.include(include);
  const results = await builder.analyze();
  const blocking = results.violations.filter(
    (violation) =>
      violation.impact === "serious" || violation.impact === "critical",
  );
  expect(blocking.map((violation) => violation.id)).toEqual([]);
}

// A caixa do elemento, que tem de existir.
export async function box(locator: Locator) {
  const value = await locator.boundingBox();
  expect(value).not.toBeNull();
  if (!value) throw new Error("sem caixa");
  return value;
}

// O ícone do h1 das listas: 24 px, decorativo, acima do texto e alinhado à
// esquerda dele (RF-02, T-176).
export async function expectIconAboveHeading(h1: Locator): Promise<void> {
  const icon = h1.locator("svg");
  await expect(icon).toHaveCount(1);
  await expect(icon).toHaveAttribute("aria-hidden", "true");
  await expect(icon).toHaveCSS("width", "24px");
  await expect(icon).toHaveCSS("height", "24px");
  const boxes = await h1.evaluate((element) => {
    const svg = element.querySelector("svg");
    const range = document.createRange();
    range.selectNodeContents(element);
    if (svg) range.setStartAfter(svg);
    const text = range.getBoundingClientRect();
    const mark = svg?.getBoundingClientRect();
    return mark
      ? { icon: { bottom: mark.bottom, left: mark.left }, text }
      : null;
  });
  if (!boxes) throw new Error("sem ícone");
  expect(boxes.icon.bottom).toBeLessThanOrEqual(boxes.text.top);
  expect(Math.abs(boxes.icon.left - boxes.text.left)).toBeLessThan(3);
}

// O svg da figura guarda a proporção do viewBox (RF-09).
export async function expectAspect(img: Locator): Promise<void> {
  const ratio = await img.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const parts = (element.getAttribute("viewBox") ?? "")
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    const vbWidth = parts[2] ?? 0;
    const vbHeight = parts[3] ?? 0;
    return Math.abs(rect.height - (rect.width * vbHeight) / vbWidth);
  });
  expect(ratio).toBeLessThanOrEqual(1);
}

// Cada rótulo da figura com pelo menos 10 px na tela, já com a escala do svg
// (RF-09, RNF-02).
export async function expectLabelScale(img: Locator): Promise<void> {
  const scales = await img.locator("css=text").evaluateAll((nodes) =>
    nodes.map((node) => {
      const size = Number.parseFloat(getComputedStyle(node).fontSize);
      const matrix = (node as SVGGraphicsElement).getScreenCTM();
      return size * Math.hypot(matrix?.a ?? 0, matrix?.b ?? 0);
    }),
  );
  expect(scales.length).toBeGreaterThan(0);
  for (const scale of scales) expect(scale).toBeGreaterThanOrEqual(10);
}

export type Channels = { r: number; g: number; b: number; a: number };

// Os canais de uma cor calculada (`rgb()` ou `rgba()`).
export function channels(color: string): Channels {
  const match = color.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/,
  );
  if (!match) throw new Error(`cor não reconhecida: ${color}`);
  return {
    r: Math.round(Number(match[1])),
    g: Math.round(Number(match[2])),
    b: Math.round(Number(match[3])),
    a: match[4] === undefined ? 1 : Number(match[4]),
  };
}

export function colorsMatch(actual: string, expected: string): boolean {
  try {
    const got = channels(actual);
    const want = channels(expected);
    return (
      got.r === want.r &&
      got.g === want.g &&
      got.b === want.b &&
      Math.abs(got.a - want.a) <= 0.001
    );
  } catch {
    return false;
  }
}

// O nome da família sem as aspas que o CSS põe.
export function unquote(name: string): string {
  const trimmed = name.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

export function hrefOf(slug: string, lang: Lang = "pt-BR"): string {
  return literals[lang].paths.post(slug);
}

// Espera dois quadros: o layout e a pintura do que o script acabou de mudar.
export async function nextFrames(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => resolve());
        });
      }),
  );
}
