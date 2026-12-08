import { rename, rmdir } from "node:fs/promises";

import type { AstroIntegration } from "astro";

// A 404 de cada idioma com prefixo (SPEC §3): o Astro só trata como 404 o
// `src/pages/404.astro`, e o `src/pages/en/404.astro` sai em `en/404/index.html`.
// A Cloudflare serve o `404.html` mais próximo do caminho pedido
// (`not_found_handling: "404-page"`), então ele vira `en/404.html`.
export function localeNotFoundIntegration(
  locales: readonly string[],
): AstroIntegration {
  return {
    name: "locale-not-found",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        for (const locale of locales) {
          const folder = new URL(`${locale}/404/`, dir);
          await rename(
            new URL("index.html", folder),
            new URL(`${locale}/404.html`, dir),
          );
          await rmdir(folder);
        }
      },
    },
  };
}
