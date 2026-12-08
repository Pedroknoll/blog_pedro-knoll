import type { GetStaticPaths } from "astro";

import { ogImage, ogStaticPaths } from "~/lib/og-route";

export const getStaticPaths = (() =>
  ogStaticPaths("en")) satisfies GetStaticPaths;

export const GET = ogImage;
