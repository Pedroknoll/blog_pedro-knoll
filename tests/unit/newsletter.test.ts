import { describe, expect, it } from "vitest";

import { buildHeaders } from "../../src/integrations/headers";
import {
  KIT_ORIGIN,
  NEWSLETTER_FORM_ID,
  newsletterAction,
  readKitResponse,
} from "../../src/lib/newsletter";

describe("newsletter [RF-24, RNF-06]", () => {
  it("o action é o endpoint de inscrição do form no Kit", () => {
    expect(newsletterAction()).toBe(
      `https://app.kit.com/forms/${NEWSLETTER_FORM_ID}/subscriptions`,
    );
    expect(NEWSLETTER_FORM_ID).toMatch(/^\d+$/);
  });

  it("o form-action da CSP admite a origem do action e só ela", () => {
    const csp = buildHeaders({ scripts: [], styles: [] });
    const formAction = /form-action ([^;\n]+)/.exec(csp)?.[1];
    expect(formAction).toBe(KIT_ORIGIN);
    expect(new URL(newsletterAction()).origin).toBe(KIT_ORIGIN);
  });

  it("o connect-src admite o Kit, além da própria origem (T-138)", () => {
    const csp = buildHeaders({ scripts: [], styles: [] });
    const connect = /connect-src ([^;\n]+)/.exec(csp)?.[1];
    expect(connect).toBe(`'self' ${KIT_ORIGIN}`);
  });
});

// Medido na T-138: com Accept: application/json, o Kit responde 200 JSON
// com status "success" ou, para um e-mail inválido, status "failed".
describe("readKitResponse [RF-24]", () => {
  const json = "application/json; charset=utf-8";
  const success =
    '{"consent":{"enabled":false},"status":"success","redirect_url":"https://app.kit.com/forms/success?form_id=10260766"}';
  const failed =
    '{"consent":{"enabled":false},"status":"failed","errors":{"fields":["email_address"],"messages":["Email address is invalid"]}}';

  it("200 JSON com status success é sucesso", () => {
    expect(
      readKitResponse({ ok: true, contentType: json, text: success }),
    ).toBe("success");
  });

  it.each([
    ["status failed", { ok: true, contentType: json, text: failed }],
    ["erro HTTP", { ok: false, contentType: json, text: success }],
    [
      "HTML no lugar do JSON",
      { ok: true, contentType: "text/html", text: "<p>ok</p>" },
    ],
    ["JSON quebrado", { ok: true, contentType: json, text: "{status" }],
    ["JSON sem status", { ok: true, contentType: json, text: "{}" }],
    ["JSON que não é objeto", { ok: true, contentType: json, text: "null" }],
    ["sem Content-Type", { ok: true, contentType: null, text: success }],
  ])("%s cai no envio normal", (_, input) => {
    expect(readKitResponse(input)).toBe("fallback");
  });
});
