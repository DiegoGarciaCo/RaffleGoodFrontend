import { setAuthToken, getAuthToken } from './client';
import { authClient } from '@/lib/auth-client';

/**
 * Auth glue between better-auth and the Go API client.
 *
 * Two ways to use it:
 *  - Automatic (preferred): syncAuthToken() reads better-auth's stored session
 *    token and hands it to the API client. SessionProvider calls this for you.
 *  - Manual: onSignIn(token) / restoreSession(token) if you ever hold the token
 *    yourself.
 *
 * better-auth's expo plugin already persists the session in SecureStore, so you
 * don't need to persist the token separately — syncAuthToken() re-reads it.
 */

/** Read better-auth's current token into the API client. Returns true if found. */
export function syncAuthToken(): boolean {
    const cookie = authClient.getCookie(); // "<token>.<sig>" or "name=<token>.<sig>" or ""
    if (cookie) {
        const value = cookie.includes('=') ? cookie.split('=').slice(1).join('=') : cookie;
        setAuthToken(value);
        return true;
    }
    setAuthToken(null);
    return false;
}

/** Manually set the token (alternative to syncAuthToken). */
export function onSignIn(token: string) {
    setAuthToken(token);
}

/** Clear the token on sign-out. */
export function onSignOut() {
    setAuthToken(null);
}

/** Alias kept for clarity at app startup. */
export function restoreSession(token: string | null) {
    setAuthToken(token);
}

export function clearAuthToken() {
    setAuthToken(null);
}

export function isAuthenticated(): boolean {
    return getAuthToken() != null;
}

export { setAuthToken, getAuthToken } from './client';
