// Newsletter no Kit (RF-24, T-116). O formulário é HTML do próprio site e
// posta direto no Kit, sem o script dele. O envio vai a app.kit.com, que
// responde 302 para app.kit.com/forms/success: a CSP só admite essa origem
// no `form-action` (RNF-06), medida na T-116.
//
// Com JavaScript (T-138), o envio vai em segundo plano, por fetch, e o card
// mostra a mensagem do site (um `<template>` do `Newsletter`); o `connect-src` admite a mesma origem. Medido
// na T-138: com `Accept: application/json`, o Kit responde 200 JSON, com
// `access-control-allow-origin: *`, e `status` "success" ou, para um e-mail
// recusado, "failed". Fora do sucesso, fica o envio normal.
// Este módulo não usa o DOM: o headers.ts o importa no build.

export const KIT_ORIGIN = "https://app.kit.com";

export const NEWSLETTER_FORM_ID = "10260766";

export function newsletterAction(formId: string = NEWSLETTER_FORM_ID): string {
  return `${KIT_ORIGIN}/forms/${formId}/subscriptions`;
}

export type KitResponse = {
  ok: boolean;
  contentType: string | null;
  text: string;
};

export function readKitResponse({
  ok,
  contentType,
  text,
}: KitResponse): "success" | "fallback" {
  if (!ok) return "fallback";
  if (!contentType?.toLowerCase().startsWith("application/json")) {
    return "fallback";
  }
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return "fallback";
  }
  if (!body || typeof body !== "object") return "fallback";
  return (body as { status?: unknown }).status === "success"
    ? "success"
    : "fallback";
}
