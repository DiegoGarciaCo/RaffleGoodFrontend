import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authClient } from '@/lib/auth-client';
import { syncAuthToken, clearAuthToken } from '@/lib/data';

interface SessionUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
}

interface SessionContextValue {
  user: SessionUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined);

// Never let a slow/unreachable auth server hang the app. On timeout we resolve
// as "logged out" — the app still opens (as a guest), which is exactly what we
// want now that browsing is public.
function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('session check timed out')), ms)
    ),
  ]);
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { data } = await withTimeout(authClient.getSession(), 8000);
      if (data?.user) {
        syncAuthToken(); // push the token into the Go API client
        setUser({
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          emailVerified: Boolean(data.user.emailVerified),
        });
      } else {
        clearAuthToken();
        setUser(null);
      }
    } catch (e) {
      console.warn('[session] could not load session:', (e as Error)?.message);
      clearAuthToken();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      /* ignore */
    } finally {
      clearAuthToken();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <SessionContext.Provider
      value={{ user, isLoading, isAuthenticated: user != null, refresh, signOut }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within <SessionProvider>');
  return ctx;
}
