import { KIND_PLURALS, kindCounts, kindPath, type Kind } from "./kind";

type WithKind = { data: { kind: Kind } };

const startHere = { href: "/comece-aqui/", label: "Comece aqui" };

export function headerLinks<T extends WithKind>(
  posts: readonly T[],
): { href: string; label: string }[] {
  return [
    startHere,
    ...kindCounts(posts).map(({ kind }) => ({
      href: kindPath(kind),
      label: KIND_PLURALS[kind],
    })),
  ];
}

function withTrailingSlash(path: string): string {
  return path.endsWith("/") ? path : `${path}/`;
}

export function isCurrentPath(pathname: string, href: string): boolean {
  return withTrailingSlash(pathname) === withTrailingSlash(href);
}
