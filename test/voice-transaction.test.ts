import { describe, expect, it } from "vitest";
import { draftSchema, matchVoiceName } from "../lib/voice-transaction";

describe("voice transaction drafts", () => {
  const draft = { type: "expense", amount: 40000, source: "Bank Jago", destination: null, description: "Laundry" };

  it("accepts integer rupiah and matches existing account names", () => {
    expect(draftSchema.parse(draft)).toEqual(draft);
    expect(matchVoiceName(draft.source, [{ id: 2, name: "bank-jago" }])).toBe("2");
  });

  it.each([0, -1, 40.5, Number.MAX_SAFE_INTEGER + 1, "40000"])("rejects invalid amount %s", (amount) => {
    expect(draftSchema.safeParse({ ...draft, amount }).success).toBe(false);
  });

  it("leaves unknown or ambiguous accounts for manual selection", () => {
    expect(matchVoiceName("Jago", [{ id: 2, name: "Bank Jago" }])).toBe("");
    expect(matchVoiceName("Bank Jago", [{ id: 2, name: "Bank Jago" }, { id: 3, name: "Bank-Jago" }])).toBe("");
  });
});
