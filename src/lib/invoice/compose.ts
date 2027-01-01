import { dayKey } from "../db";
import { roundDurationSec } from "../duration";
import { roundCents } from "../money";
import { entryCurrency } from "../reports/aggregate";
import type { InvoiceProfile, Project, TimeEntry } from "../types";

// Rounding policy: every line amount is rounded to cents up front, then
// subtotal/tax/total are derived from the already-rounded numbers. This
// trades a possible 1-cent remainder vs. the unrounded sum for the
// invoice invariant "line items add up to the displayed subtotal".

export interface InvoiceLineItem {
  description: string;
  date?: string;
  hours: number;
  rate: number;
  amount: number;
}

export interface ComposedInvoice {
  number?: string;
  date: number;
  recipient: {
    name: string;
    address?: string;
  };
  issuer: InvoiceProfile;
  project?: Project;
  range: { from: number; to: number };
  currency: string;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  taxRate?: number;
  taxAmount: number;
  total: number;
}

export interface ComposeOptions {
  groupBy: "entry" | "day";
  roundToMinutes: 0 | 1 | 5 | 15 | 30;
  recipient: { name: string; address?: string };
  invoiceNumber?: string;
  invoiceDate?: number;
  project?: Project;
  range: { from: number; to: number };
  issuer: InvoiceProfile;
  /** The invoice's one currency; entries billed in another one are left out. */
  currency: string;
  /** Currency of entries and projects without one of their own; default `currency`. */
  fallbackCurrency?: string;
  fallbackRate?: number;
}

/** Currencies the billable entries are priced in — one invoice covers one of them. */
export function invoiceCurrencies(
  entries: TimeEntry[],
  project: Project | undefined,
  fallbackCurrency: string,
): string[] {
  const billable = entries.filter((e) => e.billable && e.durationSec > 0);
  return [...new Set(billable.map((e) => entryCurrency(e, project, fallbackCurrency)))].toSorted();
}

export function composeInvoice(entries: TimeEntry[], options: ComposeOptions): ComposedInvoice {
  const fallbackCurrency = options.fallbackCurrency ?? options.currency;
  const billable = entries.filter(
    (e) =>
      e.billable &&
      e.durationSec > 0 &&
      entryCurrency(e, options.project, fallbackCurrency) === options.currency,
  );
  const lineItems: InvoiceLineItem[] = [];
  if (options.groupBy === "day") {
    const byDay = new Map<
      string,
      { day: string; sec: number; rate: number | undefined; descriptions: Set<string> }
    >();
    for (const e of billable) {
      const day = dayKey(e.startedAt);
      const rate = e.hourlyRateSnapshot ?? options.project?.hourlyRate ?? options.fallbackRate;
      // One line per day *and* rate: entries billed at different rates on the
      // same day must not all be priced at the first entry's rate.
      const key = `${day}|${rate ?? ""}`;
      const bucket = byDay.get(key) ?? {
        day,
        sec: 0,
        rate,
        descriptions: new Set<string>(),
      };
      bucket.sec += roundDurationSec(e.durationSec, options.roundToMinutes);
      if (e.description) bucket.descriptions.add(e.description);
      byDay.set(key, bucket);
    }
    const ordered = Array.from(byDay.values()).sort(
      (a, b) => a.day.localeCompare(b.day) || (a.rate ?? 0) - (b.rate ?? 0),
    );
    for (const bucket of ordered) {
      const hours = bucket.sec / 3600;
      const rate = bucket.rate ?? 0;
      const description =
        bucket.descriptions.size > 0
          ? Array.from(bucket.descriptions).join("; ")
          : "Geleistete Stunden";
      lineItems.push({
        description,
        date: bucket.day,
        hours,
        rate,
        amount: roundCents(hours * rate),
      });
    }
  } else {
    for (const e of billable.slice().sort((a, b) => a.startedAt - b.startedAt)) {
      const rate = e.hourlyRateSnapshot ?? options.project?.hourlyRate ?? options.fallbackRate ?? 0;
      const sec = roundDurationSec(e.durationSec, options.roundToMinutes);
      const hours = sec / 3600;
      lineItems.push({
        description: e.description || "Geleistete Stunden",
        date: dayKey(e.startedAt),
        hours,
        rate,
        amount: roundCents(hours * rate),
      });
    }
  }
  const subtotal = roundCents(lineItems.reduce((s, l) => s + l.amount, 0));
  const taxRate = options.issuer.taxRate;
  const taxAmount = taxRate ? roundCents(subtotal * (taxRate / 100)) : 0;
  const total = roundCents(subtotal + taxAmount);
  return {
    number: options.invoiceNumber,
    date: options.invoiceDate ?? Date.now(),
    recipient: options.recipient,
    issuer: options.issuer,
    project: options.project,
    range: options.range,
    currency: options.currency,
    lineItems,
    subtotal,
    taxRate,
    taxAmount,
    total,
  };
}
