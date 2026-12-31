import { expect, it, vi } from "vitest";
import type { ComposedInvoice } from "../compose";
import { generateInvoicePdf } from "../pdf";

/** Every printed line with the y position it ends up at. */
const printed: { text: string; y: number }[] = [];

vi.mock("jspdf", () => ({
  jsPDF: class {
    setFont() {}
    setFontSize() {}
    line() {}
    addPage() {}
    splitTextToSize(text: string) {
      return text.split("; ");
    }
    text(text: string | string[], _x: number, y: number) {
      for (const [i, line] of [text].flat().entries()) printed.push({ text: line, y: y + i * 5 });
    }
    output() {
      return new Blob();
    }
  },
}));

it("never prints a long line item below the page edge", async () => {
  const line = (n: number, parts: number) => ({
    description: Array.from({ length: parts }, (_, i) => `Aufgabe ${n}.${i}`).join("; "),
    hours: 1,
    rate: 100,
    amount: 100,
  });
  const invoice: ComposedInvoice = {
    date: 0,
    recipient: { name: "Kunde" },
    issuer: {},
    range: { from: 0, to: 0 },
    currency: "EUR",
    lineItems: Array.from({ length: 12 }, (_, i) => line(i, 11)),
    subtotal: 1200,
    taxAmount: 0,
    total: 1200,
  };
  await generateInvoicePdf(invoice, "de-DE");
  expect(printed.filter((l) => l.text.startsWith("Aufgabe"))).toHaveLength(12 * 11);
  expect(Math.max(...printed.map((l) => l.y))).toBeLessThanOrEqual(287);
});
