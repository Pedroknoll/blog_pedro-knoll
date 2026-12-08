---
paths:
  - "src/lib/og-image.ts"
  - "src/lib/og.ts"
  - "src/lib/og-route.ts"
  - "src/pages/blog/*/og.png.ts"
  - "src/pages/en/blog/*/og.png.ts"
  - "src/assets/brand/og-ficha.ts"
---

# OG e sharp

- O `sharp` desenha texto pelo Pango, que só lê TTF: com woff2, cai noutra face sem erro.
- No macOS, o Pango usa as fontes do sistema e ignora o `text.fontfile`. Por isso o `src/lib/og-image.ts` grava as TTF e um `fonts.conf` numa pasta de `os.tmpdir()` e põe `FONTCONFIG_FILE` e `PANGOCAIRO_BACKEND=fc` antes do primeiro texto do processo: só as fontes da marca existem.
- O `sharp` recorta o texto pela tinta, e não pela linha de base: cada linha leva uma escora invisível (`alpha="1"`).
