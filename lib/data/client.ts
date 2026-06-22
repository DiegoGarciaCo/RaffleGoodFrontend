/**
 * Core API client.
 *
 * Every domain module (raffles, draws, etc.) builds on `apiFetch`, which
 * handles the base URL, the auth token, JSON parsing, and uniform errors.
 *
 * Set EXPO_PUBLIC_API_URL in your env (e.g. app.config / .env):
 *   EXPO_PUBLIC_API_URL=http://localhost:8080
 * On a physical device, use your machine's LAN IP, not localhost.
 */

const BASE_URL =
    process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:8080';

// ─── Auth token storage ─────────────────────────────────────────────────────
// The token is set once after login (from better-auth) and reused on every
// request. Swap getToken/setToken for expo-secure-store in production.

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
    authToken = token;
}

export function getAuthToken(): string | null {
    return authToken;
}

// ─── Error type ───────────────────────────────────────────────────────────────

export class ApiError extends Error {
    status: number;
    body: unknown;
    constructor(status: number, message: string, body?: unknown) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.body = body;
    }
}

interface RequestOptions {
    method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
    body?: unknown;
    // query params; undefined/null values are dropped
    query?: Record<string, string | number | boolean | undefined | null>;
    // override/disable auth for a specific call
    auth?: boolean;
    signal?: AbortSignal;
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
    const url = new URL(BASE_URL + path);
    if (query) {
        for (const [k, v] of Object.entries(query)) {
            if (v !== undefined && v !== null && v !== '') {
                url.searchParams.set(k, String(v));
            }
        }
    }
    return url.toString();
}

/**
 * apiFetch is the single entry point for all requests. Returns the parsed JSON
 * body typed as T, or throws ApiError on a non-2xx response.
 */
export async function apiFetch<T>(path: string, opts: RequestOptions = {}): Promise<T> {
    const { method = 'GET', body, query, auth = true, signal } = opts;

    const headers: Record<string, string> = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (auth && authToken) headers['Authorization'] = `Bearer ${authToken}`;

    const res = await fetch(buildUrl(path, query), {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal,
    });

    // 204 No Content (saves, deletes, event logging) → nothing to parse.
    if (res.status === 204) return undefined as T;

    const text = await res.text();
    const data = text ? safeJson(text) : undefined;

    if (!res.ok) {
        let message = `request failed (${res.status})`;
        if (data && typeof data === 'object' && 'error' in data) {
            const e = (data as { error?: unknown }).error;
            if (typeof e === 'string' && e) message = e;
        }
        throw new ApiError(res.status, message, data);
    }

    return data as T;
}

function safeJson(text: string): unknown {
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

export { BASE_URL };
