// Botão Copiar na barra de cada bloco de código do post (RF-06). Só existe
// com JavaScript e clipboard.
import { commonStrings } from "~/i18n/common";
import { documentLocale } from "~/i18n/locales";
import { appendStatus, bindCopy, clipboardWriter } from "~/lib/copy-button";

export function initCodeCopy(): void {
  const writeText = clipboardWriter();
  const article = document.querySelector("article");
  if (!writeText || !article) return;

  const status = appendStatus(article);
  const copy = commonStrings(documentLocale()).copyCode;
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
      ...copy,
    });
    bar.append(button);
  }
}
