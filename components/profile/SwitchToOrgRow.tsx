import React, { useEffect, useState } from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { getMyOrg, ApiError } from '@/lib/data';
import { useSession } from '@/components/SessionProvider';
import { setLastMode } from '@/lib/ModePreference';

const PURPLE = '#534AB7';

/**
 * Participant-profile control that lets an org member cross over to the org side.
 * It self-checks membership: if the signed-in user isn't part of a nonprofit
 * (or is a guest), it renders nothing. Render <SwitchToOrgRow /> in
 * app/(participant)/profile.tsx.
 */
export function SwitchToOrgRow() {
  const { isAuthenticated } = useSession();
  const [isMember, setIsMember] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!isAuthenticated) {
      setIsMember(false);
      return;
    }
    (async () => {
      try {
        await getMyOrg();
        if (!cancelled) setIsMember(true);
      } catch (e) {
        if (!cancelled) setIsMember(false);
        // 403 (not a member) or network — either way, hide the row.
        void (e as ApiError);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  if (!isMember) return null;

  async function goToOrg() {
    await setLastMode('org');
    router.replace('/(nonprofit)/dashboard');
  }

  return (
    <Pressable style={styles.btn} onPress={goToOrg}>
      <Text style={styles.text}>Switch to organizer view</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    marginTop: 24,
    marginHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: PURPLE,
    alignItems: 'center',
  },
  text: { color: PURPLE, fontSize: 16, fontWeight: '700' },
});
