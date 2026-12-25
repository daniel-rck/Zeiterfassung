/**
 * The number after `current`: its trailing digits plus one, in their width
 * ("2026-0012" → "2026-0013"). Plain numbers are at least four digits wide.
 * `null` when it does not end in digits.
 */
export function nextInvoiceNumber(current: string): string | null {
  const match = /^(.*?)(\d+)$/.exec(current.trim());
  if (!match) return null;
  const [, prefix = "", digits = ""] = match;
  const width = prefix === "" ? Math.max(4, digits.length) : digits.length;
  return prefix + String(Number(digits) + 1).padStart(width, "0");
}
