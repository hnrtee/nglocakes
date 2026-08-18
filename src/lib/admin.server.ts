import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";

export type AdminRole = "owner" | "staff";

export type AdminSession = {
  username: string;
  role: AdminRole;
  expiresAt: number;
};

const adminSessionLifetimeMs = 8 * 60 * 60 * 1000;

function getAdminSessionCookieName(): string {
  return process.env["ADMIN_SESSION_NAME"] ?? "nglocakes_admin_session";
}

function getAdminSessionSecret(): string {
  return (
    process.env["ADMIN_SESSION_SECRET"] ??
    process.env["VITE_ADMIN_SESSION_SECRET"] ??
    "nglocakes-local-dev-secret-change-me"
  );
}

function getOwnerUsername(): string {
  return (
    process.env["ADMIN_OWNER_USERNAME"] ??
    process.env["ADMIN_USERNAME"] ??
    process.env["VITE_ADMIN_OWNER_USERNAME"] ??
    "owner"
  );
}

function getStaffUsernames(): string[] {
  return (process.env["ADMIN_STAFF_USERNAMES"] ?? process.env["VITE_ADMIN_STAFF_USERNAMES"] ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

export function getAdminRoleForUsername(username: string): AdminRole | null {
  const normalized = username.trim();
  if (!normalized) return null;
  if (normalized === getOwnerUsername()) return "owner";
  if (getStaffUsernames().includes(normalized)) return "staff";
  return null;
}

async function createSessionSignature(payload: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = encoder.encode(getAdminSessionSecret());
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    key,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(payload));
  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function createAdminSessionToken(session: AdminSession): Promise<string> {
  const payload = JSON.stringify({
    username: session.username,
    role: session.role,
    exp: session.expiresAt,
  });
  const encodedPayload = encodeURIComponent(payload);
  const signature = await createSessionSignature(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

export async function verifyAdminSessionToken(token: string): Promise<AdminSession | null> {
  if (!token || typeof token !== "string") return null;
  const [encodedPayload, signature] = token.split(".");
  if (!encodedPayload || !signature) return null;

  const expectedSignature = await createSessionSignature(encodedPayload);
  if (expectedSignature !== signature) return null;

  try {
    const payload = JSON.parse(decodeURIComponent(encodedPayload)) as {
      username: string;
      role: AdminRole;
      exp: number;
    };
    if (!payload.username || !payload.role || !payload.exp) return null;
    const role = getAdminRoleForUsername(payload.username);
    if (role !== payload.role) return null;
    if (payload.exp < Date.now()) return null;
    return { username: payload.username, role, expiresAt: payload.exp };
  } catch {
    return null;
  }
}

export async function setAdminSession(session: AdminSession): Promise<string> {
  const token = await createAdminSessionToken(session);
  setCookie(getAdminSessionCookieName(), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env["NODE_ENV"] === "production",
    path: "/",
    maxAge: Math.max(1, Math.floor((session.expiresAt - Date.now()) / 1000)),
  });
  return token;
}

export async function clearAdminSession(): Promise<void> {
  deleteCookie(getAdminSessionCookieName(), { path: "/" });
}

export async function getAdminSessionFromRequest(): Promise<AdminSession | null> {
  const cookieValue = getCookie(getAdminSessionCookieName());
  if (!cookieValue) return null;
  return verifyAdminSessionToken(cookieValue);
}

export async function requireAdminSession(requiredRole?: AdminRole): Promise<AdminSession> {
  const session = await getAdminSessionFromRequest();
  if (!session) throw new Error("Unauthorized");
  if (requiredRole && session.role !== requiredRole) throw new Error("Owner access required");
  return session;
}

export function verifyAdminToken(token: string): boolean {
  return (
    token ===
    (process.env["ADMIN_TOKEN"] ?? process.env["VITE_ADMIN_TOKEN"] ?? "local-admin-dev-token")
  );
}

export const DEFAULT_ADMIN_SESSION_LIFETIME_MS = adminSessionLifetimeMs;
