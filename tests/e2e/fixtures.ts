// O slug é o nome da pasta da fixture; o href de cada idioma sai dele.
function fixture<Slug extends string, Rest extends object>(
  slug: Slug,
  rest: Rest,
) {
  return {
    slug,
    href: `/blog/${slug}/` as const,
    enHref: `/en/blog/${slug}/` as const,
    ...rest,
  };
}

export const fixtureMd = fixture("fixture-md", {
  title: "Fixture de Markdown",
  description:
    "Post de prova em Markdown, com títulos aninhados, código, fórmula, citações e apêndice.",
  // chave-a é video e chave-b é paper: o grupo Papers vem antes, e a ordem
  // dos números inverte a do frontmatter (T-117).
  keys: ["chave-b", "chave-a"],
  groups: ["Papers · 1", "Vídeos · 1"],
  citationTitles: ["Segunda nota da fixture", "Notas sobre a fixture"],
  authorLines: [
    "Alan Turing, 2000. Caderno de prova.",
    "Ada Lovelace e Grace Hopper, 2000. Caderno de prova.",
  ],
  appendixHeading: "Apêndice A · Notas da fixture",
  bodyTerm: "exercita",
  descriptionTerm: "aninhados",
} as const);

export const fixtureMdx = fixture("fixture-mdx", {
  title: "Fixture de MDX",
  // Na ordem dos grupos: Modelos, Papers, Textos. O gpt2 não tem marcador no
  // texto (citação indireta, T-117).
  keys: ["gpt2", "distill-multimodal", "astro-unified"],
  groups: ["Modelos · 1", "Papers · 1", "Textos · 1"],
  appendixHeading: "Apêndice A · Como as citações funcionam",
  // No corpo dos dois idiomas: "modelo do Distill" e "Distill model" (RF-15).
  bothLanguagesTerm: "Distill",
  notebook:
    "https://molab.marimo.io/github/Pedroknoll/blog_pedro-knoll/blob/main/src/content/posts/fixture-mdx/notebooks/prova.py",
} as const);

export const fixtureSemTitulos = fixture("fixture-sem-titulos", {
  title: "Fixture sem títulos",
} as const);

export const fixtureFormulas = fixture("fixture-formulas", {
  title: "Fixture de fórmulas",
  inline: 33,
  display: 10,
  katex: [
    "KaTeX_AMS-Regular",
    "KaTeX_Main-Bold",
    "KaTeX_Main-Regular",
    "KaTeX_Math-Italic",
    "KaTeX_Size1-Regular",
    "KaTeX_Size2-Regular",
  ],
  brandFiles: 5,
} as const);

// As quatro fixtures, na ordem do disco (T-39).
export const fixtures = [
  fixtureFormulas,
  fixtureMd,
  fixtureMdx,
  fixtureSemTitulos,
] as const;

export const fixtureTag = "fixture";
export const fixtureTagMath = "math";
