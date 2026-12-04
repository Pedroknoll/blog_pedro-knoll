import { describe, expect, it } from "vitest";

import { readKitResponse } from "../../src/lib/newsletter";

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
