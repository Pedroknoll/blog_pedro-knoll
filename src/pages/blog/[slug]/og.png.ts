import type { GetStaticPaths } from "astro";

import { ogImage, ogStaticPaths } from "~/lib/og-route";

export const getStaticPaths = (() =>
  ogStaticPaths("pt-br")) satisfies GetStaticPaths;

export const GET = ogImage;
