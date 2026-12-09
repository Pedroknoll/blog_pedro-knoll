// O que não muda com o idioma. O texto de cada idioma fica em `literals.ts`.

export const siteTitle = "pk.log";
export const authorName = "Pedro Knoll";
export const authorGithub = "https://github.com/Pedroknoll";
export const authorLinkedin =
  "https://www.linkedin.com/in/pedro-henrique-knoll-giacometo/";
export const authorYoutube = "https://www.youtube.com/@pklog";
const separator = " · ";

export const homeTitle = `${siteTitle}${separator}${authorName}`;

export function titled(page: string) {
  return `${page}${separator}${siteTitle}${separator}${authorName}`;
}

export const figureWidth = 280;

// O nome e o tamanho das figuras da fixture-mdx; o texto delas está em
// `literals.ts` (`figures`).
export const figureNames = {
  matrixVector: "t72-matrix-vector",
  tensor: "t72-tensor",
  step: "t20-stepper",
  heat: "t20-heatmap",
} as const;
export const stepSize = { width: 124, height: 156 } as const;
export const heatSize = { width: 216, height: 248 } as const;
