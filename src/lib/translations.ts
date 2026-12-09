import { extname } from "node:path";

type OriginalEntry = {
  id: string;
  filePath?: string;
  data: { draft: boolean; cover?: unknown };
};

type TranslationEntry = {
  id: string;
  filePath?: string;
  data: { coverAlt?: string };
};

function checkPair(original: OriginalEntry, translation: TranslationEntry) {
  const folder = translation.id;
  const expected = extname(original.filePath ?? "");
  if (extname(translation.filePath ?? "") !== expected) {
    throw new Error(
      `Tradução com extensão diferente da do original na pasta ${folder}: ${translation.filePath}, e o original é ${original.filePath}. Use index.en${expected}.`,
    );
  }
  if (original.data.cover && !translation.data.coverAlt) {
    throw new Error(
      `Tradução sem coverAlt na pasta ${folder}: o original tem cover, e ${translation.filePath} precisa do coverAlt em inglês.`,
    );
  }
}

// Post com `draft: false` sem tradução quebra o build, com ou sem
// SHOW_DRAFTS; rascunho sem tradução passa (§6, RNF-09).
function requireTranslations(
  originals: readonly OriginalEntry[],
  pairs: ReadonlyMap<string, unknown>,
) {
  const missing = originals.find(
    (entry) => !entry.data.draft && !pairs.has(entry.id),
  );
  if (!missing) return;
  const expected = `index.en${extname(missing.filePath ?? "")}`;
  throw new Error(
    `Post publicado sem tradução na pasta ${missing.id}: ${missing.filePath} tem draft: false e não tem ${expected}. Traduza-o ou marque draft: true.`,
  );
}

// O par original e tradução, pelo id (a pasta). Recebe todos os originais,
// rascunhos inclusive, e quebra o build com tradução sem original, com
// extensão diferente da do original, sem o coverAlt que o original pede ou
// com post publicado sem tradução (§6, RNF-09).
export function pairTranslations<T extends TranslationEntry>(
  originals: readonly OriginalEntry[],
  translations: readonly T[],
): Map<string, T> {
  const byId = new Map(originals.map((entry) => [entry.id, entry]));
  const pairs = new Map<string, T>();
  for (const translation of translations) {
    const original = byId.get(translation.id);
    if (!original) {
      throw new Error(
        `Tradução sem original: ${translation.filePath} não tem index.md nem index.mdx na pasta ${translation.id}.`,
      );
    }
    checkPair(original, translation);
    pairs.set(translation.id, translation);
  }
  requireTranslations(originals, pairs);
  return pairs;
}

// O post em inglês: a entrada da tradução (o `render()` lê o `filePath`, o
// `rendered` e o `deferredRender` dela, e renderiza o corpo em inglês) com os
// campos do original por baixo dos traduzidos, sem o `sourceHash`.
export function localizePost<
  O extends { data: object },
  T extends { data: { sourceHash: string } },
>(original: O, translation: T): Omit<T, "data"> & { data: O["data"] } {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- tira o hash dos dados
  const { sourceHash, ...fields } = translation.data;
  return { ...translation, data: { ...original.data, ...fields } };
}
