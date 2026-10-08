import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams, Redirect } from 'expo-router';
import { useStripe } from '@stripe/stripe-react-native';
import { useSession } from '@/components/SessionProvider';
import { getRaffle, checkout, ApiError, type RaffleDetail } from '@/lib/data';

const TEAL = '#1D9E75';

export default function CheckoutScreen() {
  const { isAuthenticated, isLoading: sessionLoading } = useSession();
  const { raffleId } = useLocalSearchParams<{ raffleId?: string }>();
  const { initPaymentSheet, presentPaymentSheet } = useStripe();

  const [raffle, setRaffle] = useState<RaffleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!raffleId) return;
    (async () => {
      try {
        const res = await getRaffle(String(raffleId));
        if (!cancelled) setRaffle(res.raffle);
      } catch {
        if (!cancelled) setRaffle(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [raffleId]);

  // Guard: guests get sent to login, then back here to finish.
  if (!sessionLoading && !isAuthenticated) {
    const back = `/checkout?raffleId=${encodeURIComponent(String(raffleId ?? ''))}`;
    return <Redirect href={{ pathname: '/(auth)/login', params: { redirect: back } }} />;
  }

  if (sessionLoading || loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!raffle) {
    return (
      <View style={styles.center}>
        <Text style={styles.errText}>Couldn't load this raffle.</Text>
        <Pressable style={styles.secondaryBtn} onPress={() => router.back()}>
          <Text style={styles.secondaryBtnText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const priceEach = raffle.ticket_price?.Valid ? Number(raffle.ticket_price.String) : 0;
  const isPWP = raffle.ticket_strategy === 'pay_what_you_pull';
  const total = priceEach * qty;

  function onSuccess() {
    Alert.alert(
      'Success!',
      'Your tickets are being added — they’ll appear in My Tickets in a moment.',
      [{ text: 'View my tickets', onPress: () => router.replace('/(participant)/tickets') }]
    );
  }

  async function handlePurchase() {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await checkout(String(raffleId), { quantity: qty });

      // Free raffle: tickets already created server-side, no payment sheet.
      if (res.free) {
        onSuccess();
        return;
      }
      if (!res.client_secret) {
        throw new Error('Payment could not be started.');
      }

      // Initialize + present the Stripe PaymentSheet.
      const init = await initPaymentSheet({
        merchantDisplayName: 'RaffleGood',
        paymentIntentClientSecret: res.client_secret,
        allowsDelayedPaymentMethods: false,
      });
      if (init.error) {
        throw new Error(init.error.message);
      }

      const { error } = await presentPaymentSheet();
      if (error) {
        // User dismissing the sheet isn't an error worth alerting on.
        if (error.code !== 'Canceled') {
          Alert.alert('Payment failed', error.message);
        }
        return;
      }

      // Payment captured — the webhook creates the tickets.
      onSuccess();
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : (e as Error)?.message ?? 'Purchase failed. Please try again.';
      Alert.alert('Could not complete purchase', msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Checkout</Text>
      <Text style={styles.raffleTitle}>{raffle.title}</Text>

      {isPWP ? (
        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            This is a pay-what-you-pull raffle — you choose your ticket numbers on the
            raffle page. Number-picking checkout is coming next.
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.row}>
            <Text style={styles.label}>Price per ticket</Text>
            <Text style={styles.value}>${priceEach.toFixed(2)}</Text>
          </View>

          <View style={styles.qtyRow}>
            <Text style={styles.label}>Quantity</Text>
            <View style={styles.stepper}>
              <Pressable style={styles.stepBtn} onPress={() => setQty((q) => Math.max(1, q - 1))}>
                <Text style={styles.stepBtnText}>−</Text>
              </Pressable>
              <Text style={styles.qtyText}>{qty}</Text>
              <Pressable style={styles.stepBtn} onPress={() => setQty((q) => q + 1)}>
                <Text style={styles.stepBtnText}>+</Text>
              </Pressable>
            </View>
          </View>

          <View style={[styles.row, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
          </View>

          <Pressable
            style={[styles.button, submitting && styles.buttonDisabled]}
            onPress={handlePurchase}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                {total > 0 ? `Pay $${total.toFixed(2)}` : `Get ${qty} ticket${qty === 1 ? '' : 's'}`}
              </Text>
            )}
          </Pressable>
        </>
      )}

      <Pressable style={styles.secondaryBtn} onPress={() => router.back()}>
        <Text style={styles.secondaryBtnText}>Cancel</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 24, gap: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  heading: { fontSize: 26, fontWeight: '700', color: '#111827' },
  raffleTitle: { fontSize: 16, color: '#374151' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  qtyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  label: { fontSize: 15, color: '#6B7280' },
  value: { fontSize: 15, color: '#111827', fontWeight: '600' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  stepBtn: {
    width: 40, height: 40, borderRadius: 10, borderWidth: 1, borderColor: '#E5E7EB',
    alignItems: 'center', justifyContent: 'center',
  },
  stepBtnText: { fontSize: 22, color: '#111827' },
  qtyText: { fontSize: 18, fontWeight: '700', color: '#111827', minWidth: 24, textAlign: 'center' },
  totalRow: { marginTop: 8, borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 16 },
  totalLabel: { fontSize: 18, fontWeight: '700', color: '#111827' },
  totalValue: { fontSize: 18, fontWeight: '700', color: TEAL },
  button: { backgroundColor: TEAL, borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 16 },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  secondaryBtn: { paddingVertical: 12, alignItems: 'center' },
  secondaryBtnText: { color: '#6B7280', fontSize: 15 },
  notice: { backgroundColor: '#F0FDF9', borderRadius: 12, padding: 16 },
  noticeText: { color: '#0F766E', fontSize: 14, lineHeight: 20 },
  errText: { fontSize: 16, color: '#111827' },
});
