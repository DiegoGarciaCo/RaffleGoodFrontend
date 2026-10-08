import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import { useSession } from '@/components/SessionProvider';
import { getMyOrg, ApiError } from '@/lib/data';

type Access = 'checking' | 'allowed' | 'not-member' | 'error';

/**
 * Wrap the (nonprofit) group's layout content in this. The org side always
 * requires BOTH a signed-in session AND membership in a nonprofit (checked via
 * GET /nonprofits/me on the Go API). Participants and guests are bounced out.
 *
 * Usage in app/(nonprofit)/_layout.tsx:
 *
 *   export default function NonprofitLayout() {
 *     return (
 *       <OrgGate>
 *         <Tabs ...>  ...your existing org tabs...  </Tabs>
 *       </OrgGate>
 *     );
 *   }
 */
export function OrgGate({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useSession();
  const [access, setAccess] = useState<Access>('checking');

  useEffect(() => {
    let cancelled = false;
    if (isLoading) return;
    if (!isAuthenticated) {
      setAccess('not-member');
      return;
    }
    (async () => {
      try {
        await getMyOrg();
        if (!cancelled) setAccess('allowed');
      } catch (e) {
        if (cancelled) return;
        if (e instanceof ApiError && (e.status === 403 || e.status === 401)) {
          setAccess('not-member');
        } else {
          setAccess('error');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, isLoading]);

  if (!isLoading && !isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  if (isLoading || access === 'checking') {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (access === 'not-member') {
    return <Redirect href="/(participant)/home" />;
  }

  if (access === 'error') {
    return (
      <View style={styles.center}>
        <Text style={styles.errTitle}>Can't reach your organization</Text>
        <Text style={styles.errBody}>
          We couldn't load your organization right now. Check your connection and try again.
        </Text>
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  errTitle: { fontSize: 17, fontWeight: '700', color: '#111827' },
  errBody: { fontSize: 14, color: '#6B7280', textAlign: 'center' },
});
