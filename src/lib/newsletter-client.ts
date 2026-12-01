// Envio da newsletter em segundo plano (RF-24, T-138, BRAND §9.14). Com
// JavaScript, o submit do form vai ao Kit por fetch, sem credencial, e, no
// sucesso, a mensagem do `<template>` do próprio card ocupa o card inteiro,
// na cor de sucesso: nada da resposta do Kit entra no DOM. Fora do sucesso
// (rede, CORS, status ou corpo inesperado), o form segue pelo envio normal,
// para a página do Kit.
import { readKitResponse } from "~/lib/newsletter";

const INVERSE = ["palette-inverse", "bg-surface", "border-transparent"];
const SUCCESS = [
  "border-success",
  "bg-success/12",
  "flex",
  "flex-col",
  "justify-center",
];

// Reserva, ainda no clique, a altura da mensagem: o card cresce dentro da
// janela de input, que o CLS não conta, e a troca cabe no espaço reservado.
function reserveHeight(card: HTMLElement, message: HTMLElement): void {
  message.style.position = "absolute";
  message.style.visibility = "hidden";
  message.style.width = `${card.clientWidth}px`;
  card.append(message);
  const borders = card.offsetHeight - card.clientHeight;
  const height = Math.max(card.offsetHeight, message.offsetHeight + borders);
  message.remove();
  message.removeAttribute("style");
  card.style.minHeight = `${height}px`;
}

async function send(form: HTMLFormElement): Promise<boolean> {
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new URLSearchParams(
        new FormData(form) as unknown as Record<string, string>,
      ),
      headers: { Accept: "application/json" },
      credentials: "omit",
    });
    const result = readKitResponse({
      ok: response.ok,
      contentType: response.headers.get("content-type"),
      text: await response.text(),
    });
    return result === "success";
  } catch {
    return false;
  }
}

function enhance(card: HTMLElement): void {
  const content = card.querySelector<HTMLElement>("[data-newsletter-content]");
  const form = content?.querySelector("form");
  const button = form?.querySelector<HTMLButtonElement>("button[type=submit]");
  const template = card.querySelector<HTMLTemplateElement>(
    "template[data-newsletter-success-template]",
  );
  const message = template?.content.firstElementChild?.cloneNode(true);
  if (!content || !form || !button || !(message instanceof HTMLElement)) {
    return;
  }
  const title = message.querySelector("h2");

  let sending = false;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (sending) return;
    sending = true;
    button.disabled = true;
    reserveHeight(card, message);

    void send(form).then((ok) => {
      if (ok) {
        card.classList.remove(...INVERSE);
        card.classList.add(...SUCCESS);
        content.replaceWith(message);
        if (title?.id) card.setAttribute("aria-labelledby", title.id);
        message.focus();
        return;
      }
      // O submit() não dispara o evento de novo: vai direto ao Kit.
      card.style.minHeight = "";
      button.disabled = false;
      sending = false;
      HTMLFormElement.prototype.submit.call(form);
    });
  });
}

export function initNewsletter(): void {
  if (typeof fetch !== "function" || typeof URLSearchParams !== "function") {
    return;
  }
  for (const card of document.querySelectorAll<HTMLElement>(
    "[data-newsletter]",
  )) {
    enhance(card);
  }
}
