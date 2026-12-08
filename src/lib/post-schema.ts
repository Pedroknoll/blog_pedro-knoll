import { z } from "astro/zod";

import { citationsSchema } from "./citations";

const appendix = z.strictObject({
  title: z.string().min(1),
  paragraphs: z.array(z.string().min(1)).min(1),
});

// Os campos que o arquivo em inglês traduz (§6), com as mesmas regras do
// original. As `citations` vêm copiadas do original, sem tradução.
export const translatableFields = {
  title: z.string().max(90),
  description: z.string().min(50).max(160),
  coverAlt: z.string().optional(),
  citations: citationsSchema,
  appendices: z.array(appendix).max(26).default([]),
};

// `strictObject`: um campo que vem do original (pubDate, kind, tags, cover,
// draft, canonical, updatedDate) no arquivo em inglês quebra o build. O hash
// é minúsculo, como o `digest("hex")` que o `check:translations` compara.
export const translationSchema = z.strictObject({
  ...translatableFields,
  sourceHash: z.string().regex(/^[0-9a-f]{64}$/, {
    error:
      "sourceHash precisa ser o SHA-256 do original, em hex minúsculo (64 caracteres)",
  }),
});
