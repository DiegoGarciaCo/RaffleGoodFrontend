import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { setLastMode } from '@/lib/ModePreference';

const TEAL = '#1D9E75';
const PURPLE = '#534AB7';

/**
 * Shown after login to users who belong to a nonprofit, so they can pick which
 * side to enter. The choice is remembered (setLastMode), so next login skips
 * this screen and goes straight to the remembered side. Both switch rows
 * (participant profile / org settings) let them change sides and update the
 * remembered choice.
 */
export default function ChooseModeScreen() {
  async function pick(mode: 'participant' | 'org') {
    await setLastMode(mode);
    if (mode === 'org') {
      router.replace('/(nonprofit)/dashboard');
    } else {
      router.replace('/(participant)/home');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Where to?</Text>
      <Text style={styles.subtitle}>You can switch anytime from your profile.</Text>

      <Pressable style={[styles.card, { borderColor: TEAL }]} onPress={() => pick('participant')}>
        <Text style={[styles.cardTitle, { color: TEAL }]}>Browse & play</Text>
        <Text style={styles.cardBody}>Discover raffles, buy tickets, watch live draws.</Text>
      </Pressable>

      <Pressable style={[styles.card, { borderColor: PURPLE }]} onPress={() => pick('org')}>
        <Text style={[styles.cardTitle, { color: PURPLE }]}>Your organization</Text>
        <Text style={styles.cardBody}>Manage raffles, see your dashboard and analytics.</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 24, justifyContent: 'center', gap: 16 },
  title: { fontSize: 28, fontWeight: '700', color: '#111827' },
  subtitle: { fontSize: 15, color: '#6B7280', marginBottom: 16 },
  card: {
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 20,
    gap: 6,
  },
  cardTitle: { fontSize: 18, fontWeight: '700' },
  cardBody: { fontSize: 14, color: '#6B7280', lineHeight: 20 },
});
