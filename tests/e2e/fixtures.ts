import type { Lang } from "./literals";

// O slug é o nome da pasta da fixture; o href de cada idioma sai dele. O
// texto que muda com o idioma (título, descrição, apêndice…) fica em `text`,
// com o href daquele idioma (T-193): `fixtureMd.text[lang]`.
function fixture<
  Slug extends string,
  Rest extends object,
  Text extends { title: string },
>(slug: Slug, rest: Rest, text: Record<Lang, Text>) {
  const href = `/blog/${slug}/` as const;
  const enHref = `/en/blog/${slug}/` as const;
  return {
    slug,
    href,
    enHref,
    ...rest,
    text: {
      "pt-BR": { href: href as string, ...text["pt-BR"] },
      en: { href: enHref as string, ...text.en },
    },
  };
}

export const fixtureMd = fixture(
  "fixture-md",
  {
    // chave-a é video e chave-b é paper: o grupo Papers vem antes, e a ordem
    // dos números inverte a do frontmatter (T-117).
    keys: ["chave-b", "chave-a"],
    citationTitles: ["Segunda nota da fixture", "Notas sobre a fixture"],
  } as const,
  {
    "pt-BR": {
      title: "Fixture de Markdown",
      description:
        "Post de prova em Markdown, com títulos aninhados, código, fórmula, citações e apêndice.",
      groups: ["Papers · 1", "Vídeos · 1"],
      authorLines: [
        "Alan Turing, 2000. Caderno de prova.",
        "Ada Lovelace e Grace Hopper, 2000. Caderno de prova.",
      ],
      appendixHeading: "Apêndice A · Notas da fixture",
      // Um termo só do corpo e um só da descrição (RF-15).
      bodyTerm: "exercita",
      descriptionTerm: "aninhados",
    },
    en: {
      title: "Markdown fixture",
      description:
        "Test post in Markdown, with nested headings, code, a formula, citations and an appendix.",
      groups: ["Papers · 1", "Videos · 1"],
      authorLines: [
        "Alan Turing, 2000. Caderno de prova.",
        "Ada Lovelace and Grace Hopper, 2000. Caderno de prova.",
      ],
      appendixHeading: "Appendix A · Fixture notes",
      bodyTerm: "exercises",
      descriptionTerm: "nested",
    },
  },
);

export const fixtureMdx = fixture(
  "fixture-mdx",
  {
    // Na ordem dos grupos: Modelos, Papers, Textos. O gpt2 não tem marcador no
    // texto (citação indireta, T-117).
    keys: ["gpt2", "distill-multimodal", "astro-unified"],
    // No corpo dos dois idiomas: "modelo do Distill" e "Distill model" (RF-15).
    bothLanguagesTerm: "Distill",
    notebook:
      "https://molab.marimo.io/github/Pedroknoll/blog_pedro-knoll/blob/main/src/content/posts/fixture-mdx/notebooks/prova.py",
  } as const,
  {
    "pt-BR": {
      title: "Fixture de MDX",
      groups: ["Modelos · 1", "Papers · 1", "Textos · 1"],
      appendixHeading: "Apêndice A · Como as citações funcionam",
    },
    en: {
      title: "MDX fixture",
      groups: ["Models · 1", "Papers · 1", "Texts · 1"],
      appendixHeading: "Appendix A · How citations work",
    },
  },
);

export const fixtureSemTitulos = fixture(
  "fixture-sem-titulos",
  {},
  {
    "pt-BR": { title: "Fixture sem títulos" },
    en: { title: "Fixture without headings" },
  },
);

export const fixtureFormulas = fixture(
  "fixture-formulas",
  {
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
  } as const,
  {
    "pt-BR": { title: "Fixture de fórmulas" },
    en: { title: "Formulas fixture" },
  },
);

// As quatro fixtures, na ordem do disco (T-39).
export const fixtures = [
  fixtureFormulas,
  fixtureMd,
  fixtureMdx,
  fixtureSemTitulos,
] as const;

// O rascunho dos testes (RF-11, T-198): `draft: true`, fora de `fixtures`,
// sem tradução e com a tag `so-rascunho`, que só ele tem.
export const fixtureDraftSlug = "fixture-rascunho";

export const fixtureTag = "fixture";
export const fixtureTagMath = "math";
