import type { ReactNode } from "react";
import { formatDecimalHours, formatRelativeDay } from "../lib/format";

export function DayGroup({
  dayTimestamp,
  totalSec,
  amountLabel,
  locale,
  children,
}: {
  dayTimestamp: number;
  totalSec: number;
  /** Formatted billable amount, empty when there is none. */
  amountLabel?: string;
  locale: string;
  children: ReactNode;
}) {
  const hours = formatDecimalHours(totalSec, locale);
  return (
    <section className="space-y-2">
      <header className="flex items-baseline justify-between border-b border-[color:var(--color-border-subtle)] pb-1.5">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-[color:var(--color-text-3)]">
          {formatRelativeDay(dayTimestamp, locale)}
        </h3>
        <div className="flex items-baseline gap-3 text-xs text-[color:var(--color-text-3)]">
          <span className="tnum font-mono">{hours} h</span>
          {amountLabel && (
            <span className="tnum font-mono text-[color:var(--color-success-600)] dark:text-[color:var(--color-success-500)]">
              {amountLabel}
            </span>
          )}
        </div>
      </header>
      <div className="space-y-1.5">{children}</div>
    </section>
  );
}
