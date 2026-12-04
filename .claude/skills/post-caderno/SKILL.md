---
name: post-caderno
description: Caderno marimo de um post do blog (degraus 4 e 5). notebooks/<nome>.py com bloco PEP 723, o componente Notebook no MDX (navegador ou gpu), marimo check --strict e a sessão para a prévia do molab. Use quando um post tiver código para o leitor rodar.
paths:
  - "src/content/posts/**"
---

# post-caderno

Degraus 4 e 5 de um post em `src/content/posts/<pasta>/` (escada na SPEC §8). O caderno é complemento opcional: o molab o abre a partir do arquivo no GitHub (SPEC §7).

Antes, leia "O componente" e "O caderno" de `src/components/marimo/CLAUDE.md`: o MDX, os dados, a sessão e o link estão lá. Não copie o link do molab nem o texto da faixa.

O agente escreve o `.py` e o autor revisa. O título vem do frontmatter, e a assinatura é a da BRAND §3, sem fólio. O texto de apresentação da primeira célula vem do autor, nesta conversa; sem frase provisória.

## Passos

1. **Arquivo:** `notebooks/<nome>.py` (nome em `a-z`, `0-9`, `_` e `-`), com o bloco PEP 723, a primeira célula com o cabeçalho da SPEC §7 (item 4) e os parâmetros como `mo.ui.*`. Modelo: `src/content/posts/fixture-mdx/notebooks/prova.py`. O autor edita com `uv run marimo edit --sandbox <arquivo>`.
2. **GPU:** pergunte ao autor se o caderno precisa de pacote sem wheel WebAssembly ou de GPU. Se precisar, o `<Notebook>` leva `gpu`, e o leitor precisa de conta no molab.
3. **No MDX** (o post vira `.mdx`): `import Notebook from "~/components/marimo/Notebook.astro";` e `<Notebook src="./notebooks/<nome>.py" />` onde o autor quiser.
4. **Conferir:** `uv run marimo check --strict <arquivo>` e `uv run ruff check <arquivo>`.
5. **Sessão** (opcional, para a prévia estática mostrar saídas): `uv run marimo export session --sandbox <arquivo>`. Confira o código 0 e a linha `ok:`; sem os dois, pare e mostre a saída. Exporte de novo só quando o caderno mudar.

O link só abre depois do push (SPEC §7).

## Onde parar

Só arquivos dentro da pasta do post (RNF-14). Mudar o `Notebook.astro`, o plugin ou o `molabUrl` é tarefa, e o post espera. Sem `css_file`. Sem `git add`, commit ou push.
