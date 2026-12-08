// A amostra de posts que o job `lighthouse` mede no modo `sample` (T-137): um
// post por traço, o que tem mais dele (o pior caso). Todos os posts passam
// pelo Lighthouse no workflow semanal `lighthouse-all.yml`.
//
// Tamanho: no máximo 4 posts, medidos nos dois idiomas com as duas homes
// (`lighthouserc.cjs`): até 10 URLs. No CI, uma URL (5 execuções) custa de
// 52 a 59 s, ~55 s (T-137, runs 48137569567 e 48137569746 do PR #187): 10
// URLs ≈ 9 min, no teto de ~10 min do job.

export type Traits = {
  math: number;
  figures: number;
  notebook: number;
  bytes: number;
};

export type PostTraits = { slug: string; traits: Traits };

export type SampledPost = { slug: string; reasons: string[] };

// O host do link que o `Notebook.astro` gera (`molabUrl`, src/lib/notebook.ts).
const MOLAB_LINK = /href="https:\/\/molab\.marimo\.io\//g;
// A raiz de cada fórmula; `katex-html`, `katex-mathml` e `katex-display`
// não casam.
const KATEX = /class="katex"/g;
const FIGURE = /<figure[\s>]/g;

function count(html: string, pattern: RegExp) {
  return html.match(pattern)?.length ?? 0;
}

export function postTraits(html: string): Traits {
  return {
    math: count(html, KATEX),
    figures: count(html, FIGURE),
    notebook: count(html, MOLAB_LINK),
    bytes: Buffer.byteLength(html, "utf8"),
  };
}

const picks: {
  trait: keyof Traits;
  reason: (value: number) => string;
}[] = [
  { trait: "math", reason: (n) => `math (${n})` },
  { trait: "figures", reason: (n) => `figuras (${n})` },
  { trait: "notebook", reason: (n) => `caderno (${n})` },
  { trait: "bytes", reason: (n) => `maior (${n} bytes)` },
];

function leader(posts: PostTraits[], trait: keyof Traits) {
  let best: PostTraits | undefined;
  for (const post of posts) {
    const value = post.traits[trait];
    if (value <= 0) continue;
    if (
      best === undefined ||
      value > best.traits[trait] ||
      (value === best.traits[trait] && post.slug < best.slug)
    ) {
      best = post;
    }
  }
  return best;
}

export function lighthouseSample(posts: PostTraits[]): SampledPost[] {
  const sample: SampledPost[] = [];
  for (const { trait, reason } of picks) {
    const post = leader(posts, trait);
    if (post === undefined) continue;
    const why = reason(post.traits[trait]);
    const existing = sample.find((entry) => entry.slug === post.slug);
    if (existing) existing.reasons.push(why);
    else sample.push({ slug: post.slug, reasons: [why] });
  }
  return sample;
}
