import { test as base } from "@playwright/test";

import { literals, type Lang, type Literals } from "./literals";

// O `test` dos specs que acham ou conferem texto (P5, RNF-04, T-193): o
// projeto do Playwright escolhe o idioma pela opção `lang`, e o `t` traz os
// literais dele. O nome é `lang`, e não `locale`, que já é a opção do
// Playwright para o idioma do navegador. O teste que roda nos dois idiomas
// leva a tag `BILINGUAL`; o projeto `en` só roda os que a têm.

export type LangOptions = { lang: Lang };

export const test = base.extend<LangOptions & { t: Literals }>({
  lang: ["pt-BR", { option: true }],
  t: async ({ lang }, use) => {
    await use(literals[lang]);
  },
});

export { expect } from "@playwright/test";
export type { Lang, Literals } from "./literals";

export const BILINGUAL = { tag: "@bilingue" } as const;
