import { describe, expect, it } from "vitest";
import { billableTotals } from "../../reports/aggregate";
import { changeDefaultCurrency } from "../currency";
import { createProject, listProjects } from "../projects";
import { patchSettings, readSettings } from "../settings";
import { createEntry, listEntries } from "../timeEntries";

const startedAt = new Date("2026-05-10T09:00:00").getTime();

async function project(over: { hourlyRate?: number; currency?: string }) {
  return createProject({
    name: "Kunde",
    color: "#000",
    billableDefault: true,
    archived: false,
    ...over,
  });
}

async function hour(over: {
  projectId?: string;
  hourlyRateSnapshot?: number;
  currencySnapshot?: string;
}) {
  return createEntry({
    description: "",
    startedAt,
    endedAt: startedAt + 3600_000,
    durationSec: 3600,
    billable: true,
    tagIds: [],
    ...over,
  });
}

async function totals() {
  const projects = await listProjects({ includeArchived: true });
  return billableTotals(await listEntries(), projects, readSettings().currency);
}

describe("changeDefaultCurrency", () => {
  it("keeps the currency of rates that were recorded without one", async () => {
    patchSettings({ currency: "EUR" });
    const p = await project({ hourlyRate: 90 });
    await hour({ projectId: p.id, hourlyRateSnapshot: 90 });
    await hour({ hourlyRateSnapshot: 10 });
    await hour({ projectId: p.id });
    const before = await totals();
    expect(before).toEqual([{ currency: "EUR", amount: 190 }]);

    await changeDefaultCurrency("CHF");

    expect(readSettings().currency).toBe("CHF");
    expect(await totals()).toEqual(before);
    expect((await listProjects())[0]?.currency).toBe("EUR");
  });

  it("leaves rates alone that have a currency, and projects without a rate", async () => {
    patchSettings({ currency: "EUR" });
    const usd = await project({ hourlyRate: 50, currency: "USD" });
    await hour({ projectId: usd.id, hourlyRateSnapshot: 50 });
    await hour({ projectId: usd.id, hourlyRateSnapshot: 40, currencySnapshot: "GBP" });
    const bare = await project({});

    await changeDefaultCurrency("CHF");

    expect(await totals()).toEqual([
      { currency: "USD", amount: 50 },
      { currency: "GBP", amount: 40 },
    ]);
    const stored = await listProjects();
    expect(stored.find((p) => p.id === bare.id)?.currency).toBeUndefined();
  });
});
