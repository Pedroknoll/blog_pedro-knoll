import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import type { AstroIntegration } from "astro";
import { close, createIndex } from "pagefind";

import { LOCALE_META, LOCALES, type Locale } from "../i18n/locales.ts";
import { pagePath } from "../lib/routes.ts";

const postGlob = "**/blog/*/index.html";
const searchCall = "search:(term,options2={})=>wrapper.search(term,options2)";

// O índice guarda a letra solta ("a", "e", "o"). Uma consulta que não existe
// e começa por essa letra volta todas as páginas, pelo prefixo inverso do
// Pagefind. O modal usa o search do createInstance; este filtro descarta o
// resultado cujo destaque é só essa letra.
const filteredSearch = `search:async(term,options2={})=>{const result=await wrapper.search(term,options2);const words=String(term??"").trim().split(/\\s+/).filter(Boolean);if(!result?.results?.length||words.every((word)=>[...word].length<=1))return result;const checks=await Promise.all(result.results.map(async(hit)=>{try{const data=await hit.data();const excerpts=[data?.excerpt];if(Array.isArray(data?.sub_results)){for(const sub of data.sub_results)excerpts.push(sub?.excerpt);}const marks=excerpts.flatMap((excerpt)=>[...String(excerpt??"").matchAll(/<mark>([^<]*)<\\/mark>/g)].map((match)=>match[1]));return marks.length===0||marks.some((mark)=>[...mark].length>1)?hit:null;}catch{return hit;}}));return{...result,results:checks.filter((hit)=>hit!==null)};}`;

async function dropLoneLetterMatches(scriptPath: string): Promise<void> {
  const source = await readFile(scriptPath, "utf8");
  const count = source.split(searchCall).length - 1;
  if (count !== 1) {
    throw new Error(
      "O Pagefind mudou o createInstance; o filtro da letra solta não entrou.",
    );
  }
  await writeFile(scriptPath, source.replace(searchCall, filteredSearch));
}

// A chave do índice de um idioma no `pagefind-entry.json`: o Pagefind separa
// as páginas pelo `<html lang>`, em minúsculas (RF-15).
export function pagefindLanguage(locale: Locale): string {
  return LOCALE_META[locale].htmlLang.toLowerCase();
}

// Os posts de cada idioma, pela chave do Pagefind: `blog/` e `en/blog/` (o
// `postGlob` casa os dois).
async function postsByLanguage(
  directory: string,
): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const locale of LOCALES) {
    const blog = join(directory, pagePath("blog", locale));
    counts[pagefindLanguage(locale)] = await postsIn(blog);
  }
  return counts;
}

function pageCounts(entry: unknown): Record<string, number> | null {
  if (typeof entry !== "object" || entry === null) return null;
  const languages = (entry as { languages?: unknown }).languages;
  if (typeof languages !== "object" || languages === null) return null;
  const counts: Record<string, number> = {};
  for (const [key, value] of Object.entries(languages)) {
    const count = (value as { page_count?: unknown } | null)?.page_count;
    counts[key] = typeof count === "number" ? count : Number.NaN;
  }
  return counts;
}

// Confere o índice de cada idioma contra os posts da pasta dele. Idioma sem
// post pode não ter índice; idioma que o site não tem é um `lang` errado.
export function languageCountErrors(
  entry: unknown,
  expected: Readonly<Record<string, number>>,
): string[] {
  const indexed = pageCounts(entry);
  if (!indexed) {
    return [
      "O pagefind-entry.json não tem languages; o formato do Pagefind mudou.",
    ];
  }
  const errors: string[] = [];
  for (const [language, posts] of Object.entries(expected)) {
    const count = indexed[language] ?? 0;
    if (count !== posts) {
      errors.push(
        `Idioma ${language}: o Pagefind indexou ${count} páginas; o build tem ${posts} posts.`,
      );
    }
  }
  for (const [language, count] of Object.entries(indexed)) {
    if (!(language in expected) && count !== 0) {
      errors.push(
        `O Pagefind indexou ${count} páginas no idioma "${language}", que o site não tem: confira o <html lang>.`,
      );
    }
  }
  return errors;
}

async function checkLanguages(
  directory: string,
  expected: Readonly<Record<string, number>>,
): Promise<void> {
  const path = join(directory, "pagefind", "pagefind-entry.json");
  const entry: unknown = JSON.parse(await readFile(path, "utf8"));
  const errors = languageCountErrors(entry, expected);
  if (errors.length > 0) throw new Error(errors.join("\n"));
}

async function postsIn(blog: string): Promise<number> {
  const entries = await readdir(blog, { withFileTypes: true }).catch(() => []);
  let count = 0;
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    try {
      await stat(join(blog, entry.name, "index.html"));
      count += 1;
    } catch {
      // Pasta sem a página do post.
    }
  }
  return count;
}

function failure(errors: readonly string[], fallback: string): Error {
  const message = errors.filter((error) => error.trim() !== "").join("\n");
  return new Error(message === "" ? fallback : message);
}

export function pagefindIntegration(): AstroIntegration {
  return {
    name: "pagefind",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const directory = fileURLToPath(dir);
        // Sem `forceLanguage`: o índice de cada idioma sai do `<html lang>`, e
        // a busca carrega o da página (RF-15).
        const created = await createIndex({
          excludeSelectors: [".katex-mathml"],
        });
        try {
          if (created.errors.length > 0 || !created.index) {
            throw failure(created.errors, "O Pagefind não criou o índice.");
          }
          const byLanguage = await postsByLanguage(directory);
          const posts = Object.values(byLanguage).reduce((a, b) => a + b, 0);
          const indexed = await created.index.addDirectory({
            path: directory,
            glob: postGlob,
          });
          if (indexed.errors.length > 0) {
            throw failure(indexed.errors, "O Pagefind não indexou o site.");
          }
          if (indexed.page_count !== posts) {
            throw new Error(
              `O Pagefind indexou ${indexed.page_count} páginas; o build tem ${posts} posts.`,
            );
          }
          const written = await created.index.writeFiles({
            outputPath: join(directory, "pagefind"),
          });
          if (written.errors.length > 0) {
            throw failure(written.errors, "O Pagefind não gravou o índice.");
          }
          await checkLanguages(directory, byLanguage);
          const perLanguage = Object.entries(byLanguage)
            .map(([language, count]) => `${language}: ${count}`)
            .join(", ");
          logger.info(
            `Pagefind indexou ${indexed.page_count} páginas (${perLanguage}).`,
          );
          await dropLoneLetterMatches(
            join(directory, "pagefind", "pagefind.js"),
          );
        } finally {
          await close();
        }
      },
    },
  };
}
