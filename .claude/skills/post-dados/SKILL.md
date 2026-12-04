---
name: post-dados
description: Dados pré-calculados de um post do blog. data/build.py com bloco PEP 723, entradas em data/raw/, o runner scripts/build-data.py com a pasta do post e pnpm check:data. Para quando uma figura ou um explorável precisar de números calculados.
disable-model-invocation: true
---

# post-dados

Só por `/post-dados`: a figura num post é decisão do autor. Números calculados de uma figura ou de um explorável, na pasta `data/` do post (SPEC §8). O agente escreve o `data/build.py` e o autor revisa. Texto que aparece na página não entra aqui.

## Pasta

`data/build.py`, entradas em `data/raw/`, saídas e `data/data.lock` ao lado do script. Modelo: `src/content/posts/fixture-mdx/data/build.py`; não copie o cálculo da fixture.

## build.py

Bloco PEP 723. Lê `raw/` e grava ao lado de si o JSON: 3 casas, chaves ordenadas, `indent=2`, UTF-8, LF. A serialização é do script.

Com dependência, `uv lock --script src/content/posts/<pasta>/data/build.py`; o `data/build.py.lock` entra no commit.

## Rodar

Sempre com a pasta (sem argumento, o runner regrava o lock de todos os posts, fora da pasta):

```sh
uv run scripts/build-data.py src/content/posts/<pasta>
```

Depois, `pnpm check:data` e `uv run ruff check src/content/posts/<pasta>`. Saídas e `data.lock` não se editam à mão: mudou a entrada ou o `build.py`, rode o runner de novo.

O JSON se importa no arquivo da figura, `figs/<Nome>.astro` (skill `post-figura`): `import <nome> from "../data/<arquivo>.json";`.

## Onde parar

Só arquivos dentro da pasta do post (RNF-14). Mudar o `scripts/build-data.py` ou o `check:data` é tarefa, e o post espera. Sem `git add`, commit ou push.
