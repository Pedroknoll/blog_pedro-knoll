// Botão Copiar na barra de cada bloco de código do post (RF-06). Só existe
// com JavaScript e clipboard.
import { appendStatus, bindCopy, clipboardWriter } from "~/lib/copy-button";

export function initCodeCopy(): void {
  const writeText = clipboardWriter();
  const article = document.querySelector("article");
  if (!writeText || !article) return;

  const status = appendStatus(article);
  for (const pre of article.querySelectorAll("pre")) {
    const frame = pre.parentElement;
    if (!frame?.classList.contains("code-frame")) continue;
    const bar = frame.firstElementChild;
    if (!bar) continue;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "code-copy-button";
    bindCopy(button, {
      writeText,
      read: () => pre.querySelector("code")?.textContent ?? "",
      status,
      idle: { text: "Copiar", label: "Copiar código" },
      done: { text: "Copiado", label: "Código copiado" },
    });
    bar.append(button);
  }
}
