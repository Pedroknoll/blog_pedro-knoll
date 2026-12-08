import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

import { KINDS } from "./lib/kind";
import { postIdFromEntry } from "./lib/post-id";
import { translatableFields, translationSchema } from "./lib/post-schema";
import {
  postsGlobPattern,
  shouldShowFixtures,
  translationsGlobPattern,
} from "./lib/published";

const showFixtures = shouldShowFixtures(import.meta.env.SHOW_FIXTURES);

const posts = defineCollection({
  loader: glob({
    pattern: postsGlobPattern(showFixtures),
    base: "./src/content/posts",
    // id = nome da pasta, validado por postIdFromEntry; é o slug de /blog/[slug]
    generateId: ({ entry }) => postIdFromEntry(entry),
  }),
  schema: ({ image }) =>
    z
      .object({
        ...translatableFields,
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        kind: z.enum(KINDS),
        tags: z
          .array(z.string().regex(/^[a-z0-9-]+$/))
          .max(6)
          .default([]),
        cover: image().optional(),
        draft: z.boolean().default(false),
        canonical: z.url().optional(),
      })
      .refine((data) => !data.cover || data.coverAlt, {
        error: "coverAlt é obrigatório quando há cover",
        path: ["coverAlt"],
      }),
});

// O inglês de cada post, `pasta/index.en.md(x)`, com o mesmo id do original.
// O par (e o que quebra o build fora do Zod) fica em src/lib/translations.ts.
const translations = defineCollection({
  loader: glob({
    pattern: translationsGlobPattern(showFixtures),
    base: "./src/content/posts",
    generateId: ({ entry }) => postIdFromEntry(entry),
  }),
  schema: translationSchema,
});

export const collections = { posts, translations };
