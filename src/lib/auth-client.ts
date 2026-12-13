import { getSession } from "next-auth/react";

/**
 * Returns the current NextAuth session.
 * For use in client components where useSession hook isn't available.
 */
export async function getClientSession() {
  if (typeof window === "undefined") return null;
  try {
    const res = await fetch("/api/auth/session");
    if (!res.ok) return null;
    const data = await res.json();
    return data.user || null;
  } catch {
    return null;
  }
}

export function getStoredShopId(): string | null {
  if (typeof window === "undefined") return null;
  // Check sessionStorage first (set by AdminLayoutWrapper)
  try {
    const demo = sessionStorage.getItem("demo_auth");
    if (demo) {
      const decoded = JSON.parse(atob(demo));
      return decoded.shopId || null;
    }
  } catch { /* ignore */ }
  // Fallback to localStorage
  try {
    const stored = localStorage.getItem("admin_session");
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.shopId || null;
    }
  } catch { /* ignore */ }
  return null;
}
