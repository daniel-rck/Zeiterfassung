import { beforeEach, expect, it, vi } from "vitest";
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

const line = (n: number, parts: number) => ({
  description: Array.from({ length: parts }, (_, i) => `Aufgabe ${n}.${i}`).join("; "),
  hours: 1,
  rate: 100,
  amount: 100,
});

const invoice = (lineItems: ComposedInvoice["lineItems"]): ComposedInvoice => ({
  date: 0,
  recipient: { name: "Kunde" },
  issuer: {},
  range: { from: 0, to: 0 },
  currency: "EUR",
  lineItems,
  subtotal: 1200,
  taxAmount: 0,
  total: 1200,
});

beforeEach(() => {
  printed.length = 0;
});

it("never prints a long line item below the page edge", async () => {
  await generateInvoicePdf(invoice(Array.from({ length: 12 }, (_, i) => line(i, 11))), "de-DE");
  expect(printed.filter((l) => l.text.startsWith("Aufgabe"))).toHaveLength(12 * 11);
  expect(Math.max(...printed.map((l) => l.y))).toBeLessThanOrEqual(287);
});

it("splits a line item that is taller than a page", async () => {
  await generateInvoicePdf(invoice([line(0, 130)]), "de-DE");
  expect(printed.filter((l) => l.text.startsWith("Aufgabe"))).toHaveLength(130);
  expect(Math.max(...printed.map((l) => l.y))).toBeLessThanOrEqual(287);
});
