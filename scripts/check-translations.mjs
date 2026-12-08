// Tradução desatualizada (§6, §10): o `sourceHash` de cada index.en.md(x)
// contra o SHA-256 do original da pasta. Só avisa (`::warning` do GitHub
// Actions no arquivo em inglês) e sai com 0; o que é inválido o build reprova.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

import { staleTranslations } from "./lib/translations-hash.ts";

function read(file) {
  return existsSync(file) ? readFileSync(file) : undefined;
}

const output = execFileSync(
  "git",
  [
    "ls-files",
    "--cached",
    "--others",
    "--exclude-standard",
    "--",
    "src/content/posts",
  ],
  { encoding: "utf8" },
);
const paths = output.split("\n").filter(Boolean);

const stale = staleTranslations(paths, read);
for (const item of stale) {
  console.log(
    `::warning file=${item.file},title=Tradução desatualizada::O sourceHash (${item.recorded}) não é o SHA-256 de ${item.original} (${item.actual}). Atualize a tradução e grave o hash novo.`,
  );
}

const total = paths.filter((file) => /\/index\.en\.mdx?$/.test(file)).length;
console.log(`${total} traduções conferidas, ${stale.length} desatualizadas`);
