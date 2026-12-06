// Utilisable dans le middleware (Edge) et côté serveur : Web Crypto uniquement.
export const ADMIN_COOKIE = "kliko_admin";

export async function adminToken(): Promise<string> {
  const data = new TextEncoder().encode(`${process.env.ADMIN_PASSWORD}:${process.env.ADMIN_SECRET}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function isAdminCookie(value: string | undefined): Promise<boolean> {
  if (!value || !process.env.ADMIN_PASSWORD || !process.env.ADMIN_SECRET) return false;
  return value === (await adminToken());
}
