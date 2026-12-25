import { useEffect, useState } from "react";

function startOfToday(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Start of the current day (ms), rolling over at midnight while the app stays open. */
export function useTodayStart(): number {
  const [todayStart, setTodayStart] = useState(startOfToday);

  useEffect(() => {
    const id = window.setInterval(() => setTodayStart(startOfToday()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  return todayStart;
}
