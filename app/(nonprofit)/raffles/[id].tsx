import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

// Nonprofit-side view of a single managed raffle. Stub for now — replace with
// the real manage/detail UI (stats, edit, publish, draw controls).
export default function ManagedRaffleDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Manage raffle</Text>
      <Text style={styles.sub}>Raffle ID: {id ?? '—'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  title: { fontSize: 20, fontWeight: '700', color: '#111827' },
  sub: { fontSize: 14, color: '#6B7280' },
});
