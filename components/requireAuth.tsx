import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect, usePathname } from 'expo-router';
import { useSession } from '@/components/SessionProvider';

/**
 * Screen-level guard for actions that require a signed-in user (checkout, etc.).
 * Wrap the screen's content in it. A guest hitting the screen is sent to login
 * with a redirect back to this exact path, so the flow resumes after they auth.
 *
 *   export default function CheckoutScreen() {
 *     return (
 *       <RequireAuth>
 *         ...your existing checkout UI...
 *       </RequireAuth>
 *     );
 *   }
 *
 * This is the safety net: even if a buy button forgets to call useRequireAuth,
 * the checkout screen itself still can't be used by a guest.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useSession();
  const pathname = usePathname();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <Redirect
        href={{
          pathname: '/(auth)/login',
          params: { redirect: pathname },
        }}
      />
    );
  }

  return <>{children}</>;
}
