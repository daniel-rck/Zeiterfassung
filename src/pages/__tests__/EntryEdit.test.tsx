import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { ConfirmProvider } from "../../components/ui/Confirm";
import { ToastProvider } from "../../components/ui/Toast";
import { getDB } from "../../lib/db/db";
import { createEntry, getEntry, startTimer, updateEntry } from "../../lib/db/timeEntries";
import { EntryEditPage } from "../EntryEdit";

async function open(id: string) {
  render(
    <ToastProvider>
      <ConfirmProvider>
        <MemoryRouter initialEntries={[`/entry/${id}`]}>
          <Routes>
            <Route path="/entry/:id" element={<EntryEditPage />} />
            <Route path="*" element={<p>Liste</p>} />
          </Routes>
        </MemoryRouter>
      </ConfirmProvider>
    </ToastProvider>,
  );
  fireEvent.change(await screen.findByLabelText("Beschreibung"), { target: { value: "Neu" } });
}

async function save(id: string) {
  fireEvent.click(screen.getByRole("button", { name: "Speichern" }));
  await waitFor(async () => expect((await getEntry(id))?.description).toBe("Neu"));
  return getEntry(id);
}

const startedAt = new Date(2026, 5, 1, 9, 0, 20).getTime();
const endedAt = new Date(2026, 5, 1, 17, 0, 20).getTime();
// 09:00 to 17:00 with one hour of breaks.
const workday = () =>
  createEntry({
    description: "Alt",
    startedAt,
    endedAt,
    durationSec: 7 * 3600,
    billable: false,
    tagIds: [],
  });

describe("EntryEditPage", () => {
  it("keeps start, end and duration when only the description changes", async () => {
    const { id } = await workday();
    await open(id);
    expect(await save(id)).toMatchObject({ startedAt, endedAt, durationSec: 7 * 3600 });
  });

  it("keeps the breaks between start and end when the duration changes", async () => {
    const { id } = await workday();
    await open(id);
    fireEvent.change(screen.getByLabelText(/Dauer/), { target: { value: "8h" } });
    expect(await save(id)).toMatchObject({
      startedAt,
      endedAt: endedAt + 3600_000,
      durationSec: 8 * 3600,
    });
  });

  it("lets a running entry be edited without stopping it", async () => {
    const { id } = await startTimer({ description: "Alt" });
    await open(id);
    expect((await save(id))?.endedAt).toBeUndefined();
  });

  it("counts finished and open breaks when a running entry gets a duration", async () => {
    const now = Date.now();
    const { id } = await startTimer({ description: "Alt" });
    const start = now - 4 * 3600_000;
    await updateEntry(id, { startedAt: start });
    const db = await getDB();
    await db.add("breaks", {
      id: "done",
      entryId: id,
      startedAt: start + 3600_000,
      endedAt: start + 5400_000,
      durationSec: 1800,
      createdAt: now,
      updatedAt: now,
    });
    await db.add("breaks", {
      id: "open",
      entryId: id,
      startedAt: now - 600_000,
      durationSec: 0,
      createdAt: now,
      updatedAt: now,
    });
    await open(id);
    fireEvent.change(screen.getByLabelText(/Dauer/), { target: { value: "2h" } });
    const saved = await save(id);
    const settled = await db.get("breaks", "open");
    expect(settled?.endedAt).toBeDefined();
    expect(saved?.durationSec).toBe(2 * 3600);
    expect(saved?.endedAt).toBe(start + (2 * 3600 + 1800 + (settled?.durationSec ?? 0)) * 1000);
  });
});
