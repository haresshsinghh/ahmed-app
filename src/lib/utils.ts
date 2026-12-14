import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Normalizes a mobile number to the storage format "+91XXXXXXXXXX".
 * - "+918452084924"        -> "+918452084924"
 * - "8452084924" (10 dig)  -> "+918452084924"
 * - "918452084924" (12 dig)-> "+918452084924"
 * - "84520 84924" (spaces)  -> "+918452084924"
 */
export function normalizeMobile(input: string): string {
  const m = input.replace(/[^0-9+]/g, "").trim();
  if (m.startsWith("+91") && m.length === 12) return m;
  if (!m.startsWith("+") && m.startsWith("91") && m.length === 12) return `+${m}`;
  if (!m.startsWith("+") && m.length === 10) return `+91${m}`;
  return m;
}
