import { useCallback } from 'react';
import { router } from 'expo-router';
import { useSession } from '@/components/SessionProvider';

/**
 * Action-level auth gate. Use it to protect a specific action (buying tickets,
 * saving a raffle) WITHOUT gating the screen the action lives on — so guests can
 * browse right up to the purchase, then are asked to sign in only at that point.
 *
 * Usage in a checkout / buy button:
 *
 *   const { requireAuth } = useRequireAuth();
 *   const onBuy = () => requireAuth(() => router.push(`/checkout?raffleId=${id}`));
 *
 * If signed in, the action runs immediately. If not, we route to login with a
 * redirect back to where they were, so the flow resumes after they authenticate.
 */
export function useRequireAuth() {
  const { isAuthenticated, isLoading } = useSession();

  const requireAuth = useCallback(
    (action: () => void, returnTo?: string) => {
      if (isAuthenticated) {
        action();
        return;
      }
      router.push({
        pathname: '/(auth)/login',
        params: returnTo ? { redirect: returnTo } : {},
      });
    },
    [isAuthenticated]
  );

  return { isAuthenticated, isLoading, requireAuth };
}
