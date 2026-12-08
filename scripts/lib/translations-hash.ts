import { sha256Hex } from "./data-lock.ts";

export type StaleTranslation = {
  file: string;
  original: string;
  recorded: string;
  actual: string;
};

const translationPath = /^(src\/content\/posts\/[^/]+)\/index\.en\.(mdx?)$/;
const sourceHashLine = /^sourceHash:\s*["']?([0-9a-f]{64})["']?\s*$/m;

function recordedHash(bytes: Uint8Array): string | undefined {
  const text = new TextDecoder().decode(bytes);
  const frontmatter = /^---\r?\n([\s\S]*?\r?\n)---/.exec(text)?.[1];
  return frontmatter ? sourceHashLine.exec(frontmatter)?.[1] : undefined;
}

function staleOne(
  file: string,
  read: (file: string) => Uint8Array | undefined,
): StaleTranslation | undefined {
  const match = translationPath.exec(file);
  if (!match) return undefined;
  const original = `${match[1]}/index.${match[2]}`;
  const translationBytes = read(file);
  const originalBytes = read(original);
  // Sem original ou sem hash válido, o build já reprova (§6).
  if (!translationBytes || !originalBytes) return undefined;
  const recorded = recordedHash(translationBytes);
  if (!recorded) return undefined;
  const actual = sha256Hex(originalBytes);
  return recorded === actual ? undefined : { file, original, recorded, actual };
}

// As traduções cujo `sourceHash` não é o SHA-256 dos bytes do original de
// mesma extensão: desatualizadas, o que avisa sem reprovar (§6, §10).
export function staleTranslations(
  paths: readonly string[],
  read: (file: string) => Uint8Array | undefined,
): StaleTranslation[] {
  return paths.flatMap((file) => {
    const stale = staleOne(file, read);
    return stale ? [stale] : [];
  });
}
