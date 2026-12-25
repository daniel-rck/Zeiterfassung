import { describe, expect, it } from "vitest";
import { nextInvoiceNumber } from "../number.ts";

describe("nextInvoiceNumber", () => {
  it.each([
    ["12", "0013"],
    ["0099", "0100"],
    ["2026-0012", "2026-0013"],
    ["RE-9", "RE-10"],
    ["Entwurf", null],
    ["", null],
  ])("%s → %s", (current, next) => {
    expect(nextInvoiceNumber(current)).toBe(next);
  });
});
