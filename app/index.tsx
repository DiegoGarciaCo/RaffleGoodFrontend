import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import { useSession } from '@/components/SessionProvider';
import { getMyOrg, ApiError } from '@/lib/data';
import { getLastMode } from '@/lib/ModePreference';

/**
 * Cold-start router. The app opens here at "/".
 *
 * Key rule: a guest is NEVER sent to login — browsing is public. We only decide
 * between the participant side and the org side:
 *   - not signed in  → participant home (guest browsing)
 *   - signed in, not an org member → participant home
 *   - signed in org member → their remembered side (org dashboard or home)
 *
 * We wait for the session check to finish first, so we don't briefly treat a
 * returning user as logged-out and misroute them.
 */
export default function Index() {
  const { isLoading, isAuthenticated } = useSession();
  const [dest, setDest] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (isLoading) return; // wait for the session check

    if (!isAuthenticated) {
      setDest('/(participant)/home');
      return;
    }

    (async () => {
      // Signed in — are they an org member? (403/anything → treat as not.)
      let isMember = false;
      try {
        await getMyOrg();
        isMember = true;
      } catch (e) {
        void (e as ApiError);
        isMember = false;
      }
      if (cancelled) return;

      if (!isMember) {
        setDest('/(participant)/home');
        return;
      }

      const last = await getLastMode();
      if (cancelled) return;
      setDest(last === 'org' ? '/(nonprofit)/dashboard' : '/(participant)/home');
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoading, isAuthenticated]);

  if (!dest) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return <Redirect href={dest as any} />;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
