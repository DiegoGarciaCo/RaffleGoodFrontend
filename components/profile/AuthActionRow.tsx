import React, { useState } from 'react';
import { Pressable, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { router } from 'expo-router';
import { useSession } from '@/components/SessionProvider';

/**
 * Auth row for the bottom of the profile screen.
 *   - Signed in  → "Sign out" (calls useSession().signOut, which hits
 *                   authClient.signOut() AND clears the Go API token)
 *   - Guest      → "Sign in"  (routes to login)
 *
 * Because browsing is public, the profile tab is reachable by guests — so this
 * must switch on auth state rather than always showing "Sign out".
 */
export function AuthActionRow() {
  const { isAuthenticated, signOut } = useSession();
  const [busy, setBusy] = useState(false);

  if (!isAuthenticated) {
    return (
      <Pressable style={styles.signIn} onPress={() => router.push('/(auth)/login')}>
        <Text style={styles.signInText}>Sign in</Text>
      </Pressable>
    );
  }

  async function handleSignOut() {
    if (busy) return;
    setBusy(true);
    try {
      await signOut();
      // Back to the public home as a guest.
      router.replace('/(participant)/home');
    } catch {
      Alert.alert('Sign out failed', 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Pressable style={styles.signOut} onPress={handleSignOut} disabled={busy}>
      {busy ? (
        <ActivityIndicator color="#DC2626" />
      ) : (
        <Text style={styles.signOutText}>Sign out</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  signOut: {
    marginTop: 24,
    marginHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    alignItems: 'center',
  },
  signOutText: { color: '#DC2626', fontSize: 16, fontWeight: '600' },
  signIn: {
    marginTop: 24,
    marginHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#1D9E75',
    alignItems: 'center',
  },
  signInText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
