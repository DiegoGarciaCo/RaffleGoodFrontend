import { useEffect, useState } from 'react';

export type UserRole = 'participant' | 'nonprofit' | null;

/**
 * Returns the current user's role from your auth session.
 *
 * TODO: replace the mock below with your real auth client:
 *
 *   import { authClient } from '../auth-client';
 *   const { data: session, isPending } = authClient.useSession();
 *   const role = session?.user?.role as UserRole ?? null;
 *
 * Your backend should set `role` on the user record when they
 * register — either 'participant' (default) or 'nonprofit'
 * (set when they create or join an org).
 */
export function useUserRole(): { role: UserRole; loading: boolean } {
    const [role, setRole] = useState<UserRole>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // --- Remove this mock and plug in your auth client ---
        const mockFetch = setTimeout(() => {
            // Default to 'participant' for testing; set to null to test the auth flow, or 'nonprofit' to test the nonprofit nav
            setRole('nonprofit');
            setLoading(false);
        }, 0);
        return () => clearTimeout(mockFetch);
        // -----------------------------------------------------
    }, []);

    return { role, loading };
}
