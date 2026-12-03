// Bloco de voto e compartilhar (RF-23, T-130, BRAND §9.14). O bloco da
// lateral aparece quando o filete do cabeçalho sai da tela ou quando o fim do
// texto entra nela, por um IntersectionObserver, sem ouvir o scroll; o CSS
// faz o resto (só opacity e transform). O botão Copiar link só existe com
// JavaScript e clipboard.
import { appendStatus, bindCopy, clipboardWriter } from "~/lib/copy-button";
import { isPastHeader } from "~/lib/share";

const COPY_TEXT = "Copiar link";
// Na tela, só Copiado: Link copiado quebrava a linha dos links na lateral.
// O nome acessível e o aviso dizem o que foi copiado.
const COPIED = { text: "Copiado", label: "Link copiado" };

function addCopyButton(
  block: HTMLElement,
  writeText: (text: string) => Promise<void>,
  status: HTMLElement,
) {
  const list = block.querySelector<HTMLElement>("[data-share-links]");
  const url = block.dataset.shareUrl;
  if (!list || !url) return;

  const button = document.createElement("button");
  button.type = "button";
  button.dataset.shareCopy = "";
  button.className = list.dataset.itemClass ?? "";
  bindCopy(button, {
    writeText,
    read: () => url,
    status,
    idle: { text: COPY_TEXT, label: COPY_TEXT },
    done: COPIED,
  });
  list.append(button);
}

export function initPostActions(): void {
  const blocks = [
    ...document.querySelectorAll<HTMLElement>("[data-post-actions]"),
  ];
  if (blocks.length === 0) return;

  const writeText = clipboardWriter();
  if (writeText) {
    const status = appendStatus(document.querySelector("article"));
    for (const block of blocks) addCopyButton(block, writeText, status);
  }

  const rail = blocks.find((block) => block.dataset.postActions === "rail");
  const header = document.querySelector("[data-post-header]");
  const end = document.querySelector("[data-rail-end]");
  if (!rail || !header || !("IntersectionObserver" in window)) return;

  // Aparece com o filete fora da tela, por cima, ou com o fim do texto na
  // tela: num post curto, o filete pode nunca sair.
  let pastHeader = false;
  let endInView = false;
  let first = true;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === header) {
        pastHeader = isPastHeader({
          isIntersecting: entry.isIntersecting,
          top: entry.boundingClientRect.top,
        });
      } else {
        endInView = entry.isIntersecting;
      }
    }
    // No primeiro aviso (post curto, ou página aberta no meio), o estado
    // inicial entra sem animação: o fade só acompanha a rolagem.
    if (first) {
      first = false;
      rail.setAttribute("data-instant", "");
      requestAnimationFrame(() => {
        requestAnimationFrame(() => rail.removeAttribute("data-instant"));
      });
    }
    rail.toggleAttribute("data-shown", pastHeader || endInView);
  });
  observer.observe(header);
  if (end) observer.observe(end);
}
