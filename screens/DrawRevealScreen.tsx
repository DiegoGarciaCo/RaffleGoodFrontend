import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
  DrawResult, DrawLiveState, DrawWinner as DefDrawWinner, currentUserWin,
} from '../lib/definitions/draw/DrawResult';
import { nullStr } from '../lib/definitions/nullValues';
import { useDrawReveal } from '../hooks/UseDrawReveal';
import { RaffleDrum } from '../components/draw/RaffleDrum';
import { WinnerRevealCard } from '../components/draw/WinnerRevealCard';
import { DrawWinnerBanner } from '../components/draw/DrawWinnerBanner';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';
import {
  getDraw, getVerifyData, connectDrawSocket, getRaffle,
  type DrawResponse, type DrawWinner as ApiDrawWinner,
} from '../lib/data';

// ─── Adapter: backend DrawResponse → the screen's frozen DrawResult ────────────

function maskName(name: string): string {
  const n = (name ?? '').trim();
  if (!n) return 'Anonymous';
  return n.split(/\s+/).map(part => (part ? `${part[0]}•••` : '')).join(' ');
}

function mapDrawStatus(s: string): DrawResult['status'] {
  switch (s) {
    case 'in_progress':
    case 'drawing':
    case 'live':
      return 'in_progress';
    case 'completed':
    case 'done':
    case 'drawn':
      return 'completed';
    default:
      return 'scheduled';
  }
}

function mapWinner(w: ApiDrawWinner, currentUserId: string): DefDrawWinner {
  const isMe = !!w.user_id && w.user_id === currentUserId;
  return {
    pull_index: w.pull_index,
    rank: w.rank,
    ticket_number: w.ticket_number,
    user_id: { UUID: w.user_id ?? '', Valid: !!w.user_id },
    masked_name: isMe ? 'You' : maskName(w.user_name),
    is_current_user: isMe,
    revealed_at_ms: w.revealed_at_ms,
    prize: {
      rank: w.rank,
      title: w.prize_title,
      description: w.prize_description,                               // NullString passthrough
      value_cents: w.prize_value_cents?.Valid ? w.prize_value_cents.Int32 : 0,
      image_url: { String: '', Valid: false },
    },
  };
}

// total_tickets comes from the raffle (tickets_sold); the draw endpoint doesn't
// carry the entrant pool, so we enrich it from getRaffle. total_participants has
// no source yet → 0 (see note).
function mapDraw(resp: DrawResponse, totalTickets: number): DrawResult {
  return {
    raffle_id: resp.raffle_item_id,
    status: mapDrawStatus(String(resp.status)),
    draw_type: resp.draw_strategy as DrawResult['draw_type'],
    reveal_order: resp.reveal_order as DrawResult['reveal_order'],
    winner_count: resp.winner_count,
    draw_started_at: resp.draw_started_at,
    draw_duration_ms: resp.draw_duration_ms,
    winners: (resp.winners ?? []).map(w => mapWinner(w, resp.current_user_id)),
    total_tickets: (resp as any).total_tickets ?? totalTickets,
    total_participants: (resp as any).total_participants ?? 0,
    seed: { String: resp.seed ?? '', Valid: !!resp.seed },
    // backend exposes verification via GET /raffles/{id}/draw/verify, not a URL —
    // mark valid when the seed is revealed so the fairness row shows post-draw.
    verification_url: { String: resp.commitment_hash ?? '', Valid: !!resp.seed },
  };
}

// Sample ticket numbers to scatter in the drum (visual only)
function sampleDrumTickets(result: DrawResult | null): number[] {
  if (!result || result.winners.length === 0) return [12, 88, 42, 71, 34, 19, 56];
  const winners = result.winners.map(w => w.ticket_number);
  const fillers = [12, 71, 34, 19, 56, 7, 99, 23].filter(n => !winners.includes(n));
  return [...winners, ...fillers].slice(0, 7);
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function DrawRevealScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [result, setResult] = useState<DrawResult | null>(null);
  const [live, setLive] = useState<DrawLiveState | null>(null);
  const [header, setHeader] = useState<{ title: string; org: string }>({ title: '', org: '' });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [resp, raffleRes] = await Promise.all([
        getDraw(id!),
        getRaffle(id!).catch(() => null),
      ]);
      const totalTickets = raffleRes?.raffle?.tickets_sold ?? 0;
      setResult(mapDraw(resp, totalTickets));
      setLive({
        raffle_id: id!,
        watchers_now: resp.watchers_now ?? 0,
        is_live: mapDrawStatus(String(resp.status)) === 'in_progress',
      });
      if (raffleRes?.raffle) {
        setHeader({
          title: raffleRes.raffle.title,
          org: nullStr(raffleRes.raffle.nonprofit_name) ?? '',
        });
      }
    } catch {
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  // Live WebSocket: only while the draw isn't finished. Watcher count updates in
  // place; a status change (scheduled → in_progress → completed) re-fetches the
  // now-frozen result so the reveal engine animates it.
  const drawStatus = result?.status;
  useEffect(() => {
    if (!id || !drawStatus || drawStatus === 'completed') return;
    const close = connectDrawSocket(id, {
      onWatcherCount: (count) =>
        setLive(prev => (prev ? { ...prev, watchers_now: count } : { raffle_id: id, watchers_now: count, is_live: true })),
      onStatusChange: () => { load(); },
    });
    return close;
  }, [id, drawStatus, load]);

  const {
    phase, revealedWinners, nextWinner,
    isLive, progress, skipToEnd,
  } = useDrawReveal({ result });

  const drumTickets = useMemo(() => sampleDrumTickets(result), [result]);
  const myWin = result ? currentUserWin(result) : null;
  const myWinRevealed = myWin
    ? revealedWinners.some(w => w.ticket_number === myWin.ticket_number)
    : false;

  const isComplete = phase === 'complete';
  const isSpinning = phase === 'spinning' || phase === 'revealing';

  const handleVerify = useCallback(async () => {
    if (!id) return;
    try {
      const data = await getVerifyData(id);
      Alert.alert(
        'Provably fair draw',
        `This draw was committed before it ran and can be independently verified.\n\n` +
        `Commitment: ${data.commitment_hash.slice(0, 20)}…\n` +
        `Revealed seed: ${data.seed.slice(0, 20)}…\n\n` +
        `Winners = ${data.algorithm.order} of HMAC(seed, ticket list) over ${data.tickets.length} tickets.`,
      );
    } catch {
      Alert.alert('Verification unavailable', 'Could not load verification data right now. Please try again shortly.');
    }
  }, [id]);

  if (loading || !result) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const statusLabel =
    isComplete ? 'Draw complete'
      : nextWinner ? `Drawing ${ordinalLabel(nextWinner.rank)}…`
        : 'Drawing…';

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>

          {isLive && !isComplete ? (
            <View style={styles.liveTag}>
              <View style={styles.liveDot} />
              <Text style={styles.liveTagText}>LIVE</Text>
            </View>
          ) : isComplete ? (
            <View style={[styles.liveTag, styles.doneTag]}>
              <Ionicons name="checkmark" size={11} color={Colors.white} />
              <Text style={styles.liveTagText}>DONE</Text>
            </View>
          ) : <View style={{ width: 60 }} />}
        </View>

        <Text style={styles.raffleName} numberOfLines={1}>
          {header.title || 'Raffle draw'}
        </Text>
        {!!header.org && <Text style={styles.raffleOrg}>{header.org}</Text>}
      </View>

      {/* Live watcher count */}
      {isLive && !isComplete && live && (
        <View style={styles.watchers}>
          <Ionicons name="eye" size={13} color={Colors.danger} />
          <Text style={styles.watchersText}>
            {live.watchers_now.toLocaleString()} watching now
          </Text>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xxxl }}
      >
        {/* Winner banner if the user won and it's been revealed */}
        {myWin && myWinRevealed && (
          <View style={{ marginTop: Spacing.lg }}>
            <DrawWinnerBanner win={myWin} />
          </View>
        )}

        {/* Drum (hidden once complete to give room to results) */}
        {!isComplete && (
          <View style={styles.drumArea}>
            <RaffleDrum
              spinning={isSpinning && !nextWinner ? true : isSpinning}
              sampleTickets={drumTickets}
              drawnNumber={
                phase === 'revealing' && revealedWinners.length > 0
                  ? revealedWinners[revealedWinners.length - 1].ticket_number
                  : null
              }
            />
            <View style={styles.stageText}>
              <Text style={styles.stageStatus}>{statusLabel}</Text>
              <Text style={styles.stageSub}>
                {result.winner_count} winner{result.winner_count !== 1 ? 's' : ''} total
                {' · '}{revealedWinners.length} drawn
              </Text>
            </View>

            {/* Skip to results */}
            {!isComplete && (
              <TouchableOpacity style={styles.skipBtn} onPress={skipToEnd}>
                <Text style={styles.skipText}>Skip to results</Text>
                <Ionicons name="play-forward-outline" size={13} color={Colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Completed header */}
        {isComplete && (
          <View style={styles.resultsHeader}>
            <Text style={styles.resultsTitle}>Winners</Text>
            <Text style={styles.resultsSub}>
              {result.total_participants > 0
                ? `${result.total_participants.toLocaleString()} participants · ${result.total_tickets.toLocaleString()} tickets`
                : `${result.total_tickets.toLocaleString()} tickets`}
            </Text>
          </View>
        )}

        {/* Revealed winners */}
        <View style={styles.winnerList}>
          {revealedWinners.map((w, i) => (
            <WinnerRevealCard
              key={w.ticket_number}
              winner={w}
              index={i}
              isLatest={!isComplete && i === revealedWinners.length - 1}
            />
          ))}
        </View>

        {/* Fairness footer (after complete) */}
        {isComplete && nullStr(result.verification_url) ? (
          <TouchableOpacity style={styles.verifyRow} onPress={handleVerify}>
            <Ionicons name="shield-checkmark-outline" size={15} color={Colors.primary} />
            <Text style={styles.verifyText}>
              Provably fair · verify this draw
            </Text>
            <Ionicons name="chevron-forward" size={14} color={Colors.textTertiary} />
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </View>
  );
}

function ordinalLabel(rank: number): string {
  const map: Record<number, string> = { 1: '1st place', 2: '2nd place', 3: '3rd place' };
  return map[rank] ?? `${rank}th place`;
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },

  header: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  iconBtn: {
    width: 38, height: 38, borderRadius: Radius.full,
    backgroundColor: Colors.background,
    borderWidth: 0.5, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  liveTag: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.danger,
    paddingHorizontal: 9, paddingVertical: 4,
    borderRadius: Radius.full,
  },
  doneTag: { backgroundColor: Colors.primaryDark },
  liveDot: { width: 5, height: 5, borderRadius: Radius.full, backgroundColor: Colors.white },
  liveTagText: {
    fontSize: Typography.size.xs,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: Colors.white,
    letterSpacing: 0.5,
  },
  raffleName: {
    fontSize: Typography.size.lg,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: Colors.textPrimary,
  },
  raffleOrg: {
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.sansMedium,
    color: Colors.primary,
    marginTop: 1,
  },

  watchers: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.borderMuted,
  },
  watchersText: {
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.sans,
    color: Colors.textSecondary,
  },

  drumArea: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.lg,
  },
  stageText: { alignItems: 'center', gap: 2 },
  stageStatus: {
    fontSize: Typography.size.base,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: Colors.textPrimary,
  },
  stageSub: {
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.sans,
    color: Colors.textTertiary,
  },
  skipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  skipText: {
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.sansMedium,
    color: Colors.textSecondary,
  },

  resultsHeader: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  resultsTitle: {
    fontSize: Typography.size.xxl,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: Colors.textPrimary,
  },
  resultsSub: {
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.sans,
    color: Colors.textTertiary,
    marginTop: 2,
  },

  winnerList: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    gap: Spacing.sm,
  },

  verifyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.lg,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 0.5,
    borderColor: Colors.primaryLight,
    backgroundColor: Colors.primaryBg,
  },
  verifyText: {
    flex: 1,
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.sansMedium,
    color: Colors.primaryDark,
  },
});
