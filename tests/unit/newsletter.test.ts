import { describe, expect, it } from "vitest";

import { buildHeaders } from "../../src/integrations/headers";
import {
  KIT_ORIGIN,
  NEWSLETTER_FORM_ID,
  newsletterAction,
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
});
