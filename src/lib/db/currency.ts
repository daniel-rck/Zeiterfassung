import { getDB, notifyMutation } from "./db";
import { patchSettings, readSettings } from "./settings";

/**
 * Write `currency` onto every stored rate that has none of its own. Such rates
 * are shown and invoiced in the default currency, so they have to be pinned
 * before the default changes — otherwise 90 EUR/h silently become 90 CHF/h.
 */
export async function pinCurrency(currency: string): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(["projects", "time_entries"], "readwrite");
  const projects = tx.objectStore("projects");
  const entries = tx.objectStore("time_entries");

  const projectCurrency = new Map<string, string | undefined>();
  let projectsChanged = false;
  for (const project of await projects.getAll()) {
    if (project.hourlyRate != null && !project.currency) {
      await projects.put({ ...project, currency });
      projectCurrency.set(project.id, currency);
      projectsChanged = true;
    } else {
      projectCurrency.set(project.id, project.currency);
    }
  }

  let entriesChanged = false;
  for (const entry of await entries.getAll()) {
    if (entry.hourlyRateSnapshot == null || entry.currencySnapshot) continue;
    const own = entry.projectId ? projectCurrency.get(entry.projectId) : undefined;
    await entries.put({ ...entry, currencySnapshot: own ?? currency });
    entriesChanged = true;
  }
  await tx.done;
  if (projectsChanged) notifyMutation("projects");
  if (entriesChanged) notifyMutation("time_entries");
}

/** Change the default currency without re-denominating what was recorded before. */
export async function changeDefaultCurrency(next: string): Promise<void> {
  const current = readSettings().currency;
  if (next === current) return;
  await pinCurrency(current);
  patchSettings({ currency: next });
}
