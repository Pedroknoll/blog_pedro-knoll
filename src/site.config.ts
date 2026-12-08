import avatar from "~/assets/avatar.jpg";
import type { Locale } from "~/i18n/locales";

export const site = {
  title: "pk.log",
  author: {
    name: "Pedro Knoll",
    // Importada: o astro:assets gera a variante de cada uso (T-134).
    avatar,
    github: "https://github.com/Pedroknoll",
    linkedin: "https://www.linkedin.com/in/pedro-henrique-knoll-giacometo/",
    youtube: "https://www.youtube.com/@pklog",
  },
  // Comentários pelo Giscus (RF-19, T-28). Os ids são públicos: a
  // API do GitHub os devolve a qualquer um. A categoria é do tipo
  // Announcement, em que só o autor e o giscus criam discussões.
  comments: {
    repo: "Pedroknoll/blog_pedro-knoll",
    repoId: "R_kgDOVH1vrw",
    category: "Comentários",
    categoryId: "DIC_kwDOVH1vr84DMI1M",
    discussions:
      "https://github.com/Pedroknoll/blog_pedro-knoll/discussions/categories/coment%C3%A1rios",
  },
  // Newsletter no Kit (RF-24, T-116, T-192): um formulário por idioma, cada
  // um com a sua lista, a confirmação e o redirecionamento para a inscrição
  // confirmada do idioma dele. Os ids são públicos: estão no action do form.
  newsletter: {
    formIds: { "pt-br": "10260766", en: "10304455" } satisfies Record<
      Locale,
      string
    >,
  },
} as const;
