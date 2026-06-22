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

export function SessionProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<SessionUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const refresh = useCallback(async () => {
        try {
            const { data } = await authClient.getSession();
            if (data?.user) {
                // Make sure the Go API client has the token before we mark authed.
                syncAuthToken();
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
        } catch {
            clearAuthToken();
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const signOut = useCallback(async () => {
        try {
            await authClient.signOut();
        } finally {
            clearAuthToken();
            setUser(null);
        }
    }, []);

    // Check for an existing session once at startup.
    useEffect(() => {
        refresh();
    }, [refresh]);

    return (
        <SessionContext.Provider
            value={{
                user,
                isLoading,
                isAuthenticated: user != null,
                refresh,
                signOut,
            }}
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
