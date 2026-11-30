// Newsletter no Kit (RF-24, T-116). O formulário é HTML do próprio site e
// posta direto no Kit, sem o script dele. O envio vai a app.kit.com, que
// responde 302 para app.kit.com/forms/success: a CSP só admite essa origem
// no `form-action` (RNF-06), medida na T-116.

export const KIT_ORIGIN = "https://app.kit.com";

export const NEWSLETTER_FORM_ID = "10260766";

export function newsletterAction(formId: string = NEWSLETTER_FORM_ID): string {
  return `${KIT_ORIGIN}/forms/${formId}/subscriptions`;
}
