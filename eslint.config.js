import eslintPluginAstro from "eslint-plugin-astro";
import eslintPluginSvelte from "eslint-plugin-svelte";
import tseslint from "typescript-eslint";

export default [
  {
    ignores: [
      "dist/**",
      "dist-fixtures/**",
      ".astro/**",
      ".wrangler/**",
      "node_modules/**",
      ".venv/**",
      "playwright-report/**",
      "test-results/**",
      "coverage/**",
      ".lighthouseci/**",
      "lhci-report/**",
      "worker/worker-configuration.d.ts",
    ],
  },
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs.recommended,
  ...eslintPluginSvelte.configs.recommended,
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: [".svelte"],
      },
    },
  },
  {
    // Guarda de complexidade: impede que uma função cresça além destes tetos.
    // Exceção só por `eslint-disable-next-line <regra> -- <motivo>` na linha
    // da função. O código de nível superior de um `<script>` de `.astro` fica
    // de fora (só o `max-depth` o vê): o script de componente vai em funções.
    files: [
      "src/**/*.{ts,js,mjs,astro,svelte}",
      "worker/**/*.{ts,js,mjs}",
      "scripts/lib/**/*.ts",
    ],
    rules: {
      complexity: ["error", 15],
      "max-statements": ["error", 30],
      "max-depth": ["error", 4],
      "max-lines-per-function": [
        "error",
        { max: 90, skipBlankLines: true, skipComments: true },
      ],
      "max-params": ["error", 5],
    },
  },
  {
    // Os posts só por `getPublishedPosts()`, que esconde os rascunhos quando
    // `SHOW_DRAFTS` não é `true`: o acesso direto à collection fica nele.
    files: ["src/**", "worker/**", "scripts/**"],
    ignores: ["src/lib/getPublishedPosts.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "astro:content",
              importNames: ["getCollection", "getEntry", "getEntries"],
              message:
                "Leia os posts por getPublishedPosts() (~/lib/getPublishedPosts), que esconde os rascunhos.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["lighthouserc.cjs"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
];
