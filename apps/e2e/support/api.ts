import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type APIRequestContext, request } from "@playwright/test";
import { API_URL, STAFF_PASSWORD } from "./env";

/** A staff user's API session for setting up data (the journeys themselves go through the browser). */
export interface StaffApi {
  get<T = unknown>(path: string): Promise<T>;
  post<T = unknown>(path: string, body?: unknown): Promise<T>;
  put<T = unknown>(path: string, body?: unknown): Promise<T>;
  patch<T = unknown>(path: string, body?: unknown): Promise<T>;
  dispose(): Promise<void>;
}

async function call<T>(
  context: APIRequestContext,
  method: "GET" | "POST" | "PUT" | "PATCH",
  path: string,
  headers: Record<string, string>,
  body?: unknown,
): Promise<T> {
  // A GET is safe to send again: once more if the connection was reset under it (a kept-alive connection closing).
  const send = () => context.fetch(`${API_URL}${path}`, { method, headers, data: body });
  const response = await send().catch((error: unknown) => {
    if (method === "GET" && String(error).includes("ECONNRESET")) return send();
    throw error;
  });
  const text = await response.text();
  if (!response.ok()) throw new Error(`${method} ${path} → ${response.status()}: ${text}`);
  return (text ? JSON.parse(text) : undefined) as T;
}

export async function staffApi(email: string, facilityId?: string): Promise<StaffApi> {
  const context = await request.newContext();
  // The API allows about 10 credential attempts a minute per client; a long run of journeys can reach that: wait out the window.
  let login: { accessToken: string } | undefined;
  for (let attempt = 1; !login; attempt += 1) {
    try {
      login = await call<{ accessToken: string }>(context, "POST", "/auth/login", {}, { email, password: STAFF_PASSWORD });
    } catch (error) {
      if (attempt >= 3 || !String((error as Error).message).includes("→ 429")) throw error;
      await new Promise((resolve) => setTimeout(resolve, 61_000));
    }
  }
  const { accessToken } = login;
  const headers = { authorization: `Bearer ${accessToken}`, ...(facilityId ? { "x-facility-id": facilityId } : {}) };
  return {
    get: (path) => call(context, "GET", path, headers),
    post: (path, body = {}) => call(context, "POST", path, headers, body),
    put: (path, body = {}) => call(context, "PUT", path, headers, body),
    patch: (path, body = {}) => call(context, "PATCH", path, headers, body),
    dispose: () => context.dispose(),
  };
}

/** Ids created by the setup project for the journeys (tests/setup.setup.ts). */
export interface SeedState {
  facilityId: string;
  practitionerId: string;
  telePractitionerId: string;
  consultVisitTypeId: string;
  onlineVisitTypeId: string;
  /** A walk-in service the kiosk offers (journey 27). */
  kioskVisitType: { id: string; name: string };
  /** The kiosk's registered device (journey 27). */
  kioskDeviceCode: string;
  /** A patient with an active MyHealth account (journey 2). */
  onlinePatient: { id: string; email: string; displayName: string };
}

// E2E_STATE_FILE gives a run of its own (with its own ports and database) a seed file of its own.
const STATE_FILE = process.env.E2E_STATE_FILE ?? join(__dirname, "../.state/seed.json");

export function saveState(state: SeedState): void {
  mkdirSync(join(__dirname, "../.state"), { recursive: true });
  writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

/**
 * The ids the setup project saved. Journeys call this at the top of the file, while Playwright is still loading tests
 * and before setup has run (on a fresh checkout the file does not exist yet), so the file is read on first use, inside
 * a test, and again each time (setup may have rewritten it).
 */
export function loadState(): SeedState {
  const read = () => JSON.parse(readFileSync(STATE_FILE, "utf8")) as SeedState;
  return new Proxy({} as SeedState, {
    get: (_target, key) => (read() as unknown as Record<string | symbol, unknown>)[key],
    has: (_target, key) => key in read(),
    ownKeys: () => Reflect.ownKeys(read()),
    getOwnPropertyDescriptor: (_target, key) => {
      const value = (read() as unknown as Record<string | symbol, unknown>)[key];
      return value === undefined ? undefined : { value, enumerable: true, configurable: true };
    },
  });
}

/** A local date (YYYY-MM-DD) in Manila, `days` from today. */
export function manilaDate(days = 0): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date(Date.now() + days * 86_400_000));
}
