---
paths:
  - "scripts/build-data.py"
  - "scripts/check-data.mjs"
  - "scripts/lib/data-lock.ts"
  - "tests/unit/data-lock.test.ts"
---

# Dados pré-calculados

A regra do post está na SPEC §8, e o uso, na skill `post-dados`; aqui, o runner e a conferência.

- **Runner** (`scripts/build-data.py`, só stdlib): lista a pasta `data/` como o `pnpm check:data`, recusa arquivo gerado que não esteja no lock, apaga as saídas antigas, roda o `data/build.py` do post em processo próprio (`uv run --script`) e grava o `data/data.lock`. Não toca nos bytes das saídas: a serialização é do `build.py`. O runner não entra no lock, e mudá-lo não invalida o dado de nenhum post.
- **Lock:** JSON com `format` (2), `generator` (o `data/build.py` do post), `inputs` e `outputs` (caminho a partir da raiz → SHA-256 dos bytes) e `python`, só informativo. As entradas são o `build.py`, o `build.py.lock` quando existe e os arquivos de `raw/`; as saídas, o resto de `data/`.
- **Conferência** (`pnpm check:data`, dentro do `pnpm lint`): refaz os hashes e falha com lock ausente ou inválido (inclusive no formato 1 ou com outro `generator`), script ou lock do post fora das entradas, caminho fora do lugar, lock sem saída, arquivo listado ausente, hash que não bate ou arquivo de `data/` fora do lock.
- Saídas e lock ficam fora do Prettier.
