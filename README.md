# pk.log

Blog técnico de Pedro Knoll, em português e em inglês: posts com figuras, visualizações interativas e cadernos marimo que abrem no molab. No ar em [pedroknoll.com](https://pedroknoll.com) e, em inglês, em [pedroknoll.com/en/](https://pedroknoll.com/en/).

O Astro gera o HTML estático, a Cloudflare serve os arquivos e, só em `/api/*` (os votos), um Worker com D1. O Python roda só na máquina do autor, para os dados dos posts.

## Como rodar

Precisa de:

- Node na versão do [`.node-version`](.node-version);
- pnpm na versão do `packageManager` do [`package.json`](package.json);
- [uv](https://docs.astral.sh/uv/), que traz o Python do [`.python-version`](.python-version), para os dados dos posts e o `marimo check`.

```sh
pnpm install
pnpm dev     # localhost:4321, sem a busca
pnpm build   # o site em dist/, com o índice da busca
```

Os outros comandos (rodar como em produção, testes, lint, Lighthouse) estão na tabela Comandos do [`.claude/CLAUDE.md`](.claude/CLAUDE.md#comandos).

## Como publicar um post

Um post é uma pasta em [`src/content/posts/`](src/content/posts/), com o original em pt-BR (`index.md` ou `index.mdx`) e a tradução ao lado (`index.en.md` ou `index.en.mdx`). Tudo o que ele usa (figuras, cadernos, dados) mora na pasta dele. O caminho passa pelas skills do Claude Code:

1. [`/novo-post`](.claude/skills/novo-post/SKILL.md) cria a pasta, como rascunho.
2. [`post-prosa`](.claude/skills/post-prosa/SKILL.md), [`post-figura`](.claude/skills/post-figura/SKILL.md), [`post-dados`](.claude/skills/post-dados/SKILL.md) e [`post-caderno`](.claude/skills/post-caderno/SKILL.md) cobrem o texto, as figuras, os dados e os cadernos.
3. [`/post-traducao`](.claude/skills/post-traducao/SKILL.md) faz a versão em inglês, que o autor revisa.
4. O checklist de publicar está no fim da `/novo-post`; a branch, a prova e a Definition of Done, na trilha Post do [`.claude/CLAUDE.md`](.claude/CLAUDE.md#trilhas).

## Onde está cada documento

| Documento                                                                                                                             | O que tem                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`specs/SPEC.md`](specs/SPEC.md)                                                                                                      | A fonte de verdade: o que o site faz e como se aceita, com os requisitos (`RF`, `RNF`), as decisões (`ADR`), os componentes, o deploy e os testes |
| [`specs/BRAND.md`](specs/BRAND.md)                                                                                                    | A identidade: nome, símbolo, cores, tipografia, ícones e voz                                                                                      |
| [`specs/ROADMAP.md`](specs/ROADMAP.md)                                                                                                | A fila das tarefas abertas (`T-xx`), com as dependências e o status                                                                               |
| [`.claude/CLAUDE.md`](.claude/CLAUDE.md)                                                                                              | Como trabalhar no repositório: trilhas, comandos, convenções, armadilhas de versão e Definition of Done                                           |
| [`src/components/viz/CLAUDE.md`](src/components/viz/CLAUDE.md) e [`src/components/marimo/CLAUDE.md`](src/components/marimo/CLAUDE.md) | O que vale só para uma pasta                                                                                                                      |
| [`.claude/rules/`](.claude/rules/)                                                                                                    | O que vale para uma área que cruza pastas (fontes, CSP, Cloudflare…)                                                                              |
| [`.claude/skills/`](.claude/skills/)                                                                                                  | Os procedimentos com passos: uma tarefa do roadmap e cada parte de um post                                                                        |

## Licenças

| O quê                                                                                                                       | Licença                                                                                                                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| O código                                                                                                                    | MIT, no [`LICENSE`](LICENSE)                                                                                                                                                                  |
| O texto e as figuras dos posts, estáticas ou interativas, em `src/content/posts/`                                           | CC BY 4.0, no [`src/content/posts/LICENSE`](src/content/posts/LICENSE): todo reuso cita a fonte (o autor, o post e o link); os cadernos, o `data/build.py` e os blocos de código seguem a MIT |
| A marca pk.log (as imagens de `src/assets/brand/` e os favicons de `public/`) e o avatar do autor (`src/assets/avatar.jpg`) | Sem licença de reuso: todos os direitos reservados                                                                                                                                            |
| As fontes IBM Plex, em `src/assets/fonts/`                                                                                  | SIL Open Font License 1.1, no [`OFL.txt`](src/assets/fonts/OFL.txt)                                                                                                                           |
