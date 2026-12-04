import { expect, test } from "@playwright/test";

import { fixtureMd } from "./fixtures";
import { open } from "./page-helpers";

// As datas e o "Atualizado em" do cabeçalho estão no post-header.spec; o
// índice da fixture-sem-titulos, no post-toc.spec.
test("fixture-md: a data de atualização no meta e h2 antes de h3 antes de h4 [RF-04]", async ({
  page,
}) => {
  await open(page, fixtureMd.href);
  await expect(
    page.locator('meta[property="article:modified_time"]'),
  ).toHaveAttribute("content", /^2000-01-09/);

  const tags = await page
    .locator("article .prose")
    .locator("h2, h3, h4")
    .evaluateAll((nodes) => nodes.map((node) => node.tagName));
  expect(tags).toEqual(["H2", "H3", "H4"]);
});
