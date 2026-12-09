// O texto da interface em inglês que só sai no build (BRAND §10,
// Microtextos): a mesma função e o mesmo lugar do `ui.pt-br.ts`, em sentence
// case, com os rótulos `/ …` em maiúsculas. Fica fora do Tailwind
// (`global.css`). A Start here guarda o texto na própria página (RF-14).
import type { UiStrings } from "./index";

export const uiEn: UiStrings = {
  skipToContent: "Skip to content",
  language: { code: "EN", name: "English" },
  bio: "Lessons and experiments in AI",
  nav: { label: "Main", startHere: "Start here" },
  theme: { label: "Theme", light: "Light", dark: "Dark" },
  searchPlaceholder: "Search",
  tags: "Tags",
  greeting: {
    photoAlt: "Photo of Pedro Knoll",
    hello: "Hi, I'm",
    // O inglês não tem o artigo do "o Pedro".
    article: "",
    intro:
      "Here I write down what I learn and test in artificial intelligence.",
    links: "Author links",
  },
  home: {
    recent: "/ RECENT",
    topVoted: "/ MOST VOTED",
    prototypes: "/ PROTOTYPES",
    ranking: "See ranking",
  },
  kinds: {
    article: {
      label: "Article",
      plural: "Articles",
      intro: "Ideas explained from problem to result.",
      noun: { one: "article", many: "articles" },
    },
    prototype: {
      label: "Prototype",
      plural: "Prototypes",
      intro: "Things built and running, and where they break.",
      noun: { one: "prototype", many: "prototypes" },
    },
  },
  postNoun: { one: "post", many: "posts" },
  pages: {
    kindDescription: (heading: string): string =>
      `Published ${heading.toLowerCase()}.`,
    blog: { heading: "Blog", description: "All posts." },
    topVoted: {
      heading: "Most voted",
      description: "Posts with at least one vote.",
      intro: "By reader votes. Ties go to the newest.",
    },
    tag: {
      heading: (tag: string): string => `Tag: ${tag}`,
      description: (tag: string): string => `Posts tagged ${tag}.`,
    },
    notFound: {
      title: "Page not found",
      heading: "This page was torn out of the notebook.",
      text: "The address may have changed, or this page hasn't been written yet. The rest of the notebook is still here.",
      back: "Back to home",
    },
  },
  list: {
    label: "/ LISTING",
    ranking: "/ RANKING",
    posts: "Posts",
    orderBy: "Sort by",
    orders: {
      newest: "Newest",
      oldest: "Oldest",
      voted: "Most voted",
    },
    filterBy: "Filter by",
    allTags: "All tags",
    rankingNeedsJs: "The ranking needs JavaScript.",
    empty: "Nothing published here yet.",
    readingList: "Reading list",
    external: " (external site)",
  },
  post: {
    toc: "In this article",
    tocLabel: "/ IN THIS ARTICLE",
    related: "/ RELATED POSTS",
    comments: "/ COMMENTS",
    commentsNoScript: "Comments need JavaScript. You can also comment on",
    share: "Share",
    shareEmail: "Email",
    voteNeedsJs: "Voting needs JavaScript.",
  },
  appendix: {
    region: "Appendix",
    label: (letter: string): string => `Appendix ${letter}`,
    id: (letter: string): string => `appendix-${letter}`,
    citations: "Citations",
    citationsId: "citations",
    citation: (n: number): string => `Citation ${n}`,
    and: " and ",
    // `article` é "Texts" para não colidir com o tipo de post "Article".
    types: {
      model: "Models",
      dataset: "Datasets",
      paper: "Papers",
      article: "Texts",
      course: "Courses",
      video: "Videos",
    },
  },
  newsletter: {
    label: "/ NEWSLETTER",
    heading: "Every Monday, 1-1-1.",
    items: [
      "AI concept, no fluff.",
      "hands-on experiment to get off the drawing board.",
      "find of the week to widen your toolkit.",
    ],
    email: "Email",
    placeholder: "Your best email",
    submit: "Subscribe for free",
    success: {
      heading: "Almost there!",
      sent: "We just sent you a confirmation email.",
      open: "Open your inbox.",
      clickBefore: "Click",
      confirm: "Confirm subscription",
      enjoy: "Enjoy the surprise we left for you there!",
      spam: "(Can't find it? Check your spam or the Promotions tab.)",
    },
  },
  callout: {
    note: "Bench note",
    caution: "Caution",
    result: "Result",
  },
  notebook: {
    gpu: "This notebook runs on a GPU server and is in Portuguese. To run it, you need a molab account; pick the GPU in the Compute panel.",
    browser:
      "This notebook runs in your browser and is in Portuguese. Change the parameters and write down what happens.",
    openGpu: "Open with GPU",
    open: "Open in marimo",
  },
  figure: { label: "Figure", data: "View data" },
};
