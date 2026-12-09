import { defineConfig } from "@playwright/test";

import type { LangOptions } from "./tests/e2e/i18n-test";

// Dois idiomas (T-193): o pt-BR roda tudo; o inglês, só os testes com a tag
// `@bilingue`, os que acham ou conferem texto da interface.
export default defineConfig<LangOptions>({
  testDir: "tests/e2e",
  projects: [
    { name: "pt-BR", use: { lang: "pt-BR" } },
    { name: "en", use: { lang: "en" }, grep: /@bilingue/ },
  ],
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  globalTimeout: 10 * 60 * 1000,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  webServer: {
    command: process.env.CI
      ? "pnpm preview --host 127.0.0.1 --port 4321"
      : "SHOW_FIXTURES=true pnpm build && pnpm preview --host 127.0.0.1 --port 4321",
    url: "http://127.0.0.1:4321",
    timeout: 120_000,
  },
  use: {
    baseURL: "http://127.0.0.1:4321",
    trace: "on-first-retry",
  },
});
