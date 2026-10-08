import React, { useState } from 'react';
import { View, Pressable, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { router } from 'expo-router';
import { useSession } from '@/components/SessionProvider';
import { setLastMode } from '@/lib/ModePreference';

const PURPLE = '#534AB7';

/**
 * Org-side controls (render <OrgModeRow /> near the bottom of (nonprofit)/org.tsx):
 *   - Switch to participant view (remembers the choice)
 *   - Sign out
 */
export function OrgModeRow() {
  const { signOut } = useSession();
  const [busy, setBusy] = useState(false);

  async function switchToParticipant() {
    await setLastMode('participant');
    router.replace('/(participant)/home');
  }

  async function handleSignOut() {
    if (busy) return;
    setBusy(true);
    try {
      await signOut();
      router.replace('/(participant)/home');
    } catch {
      Alert.alert('Sign out failed', 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <Pressable style={styles.switchBtn} onPress={switchToParticipant}>
        <Text style={styles.switchText}>Switch to participant view</Text>
      </Pressable>

      <Pressable style={styles.signOut} onPress={handleSignOut} disabled={busy}>
        {busy ? (
          <ActivityIndicator color="#DC2626" />
        ) : (
          <Text style={styles.signOutText}>Sign out</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12, marginTop: 24, marginHorizontal: 24 },
  switchBtn: { paddingVertical: 14, borderRadius: 12, backgroundColor: PURPLE, alignItems: 'center' },
  switchText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  signOut: {
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    alignItems: 'center',
  },
  signOutText: { color: '#DC2626', fontSize: 16, fontWeight: '600' },
});
