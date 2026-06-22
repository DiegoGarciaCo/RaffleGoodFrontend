import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity,
    StyleSheet, ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
    DrawResult, DrawLiveState, currentUserWin,
} from '../lib/definitions/draw/DrawResult';
import { nullStr } from '../lib/definitions/nullValues';
import { useDrawReveal } from '../hooks/UseDrawReveal';
import { RaffleDrum } from '../components/draw/RaffleDrum';
import { WinnerRevealCard } from '../components/draw/WinnerRevealCard';
import { DrawWinnerBanner } from '../components/draw/DrawWinnerBanner';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';

// ─── Mock fetch ───────────────────────────────────────────────────────────────
// TODO: replace with GET /raffles/:id/draw  (poll or websocket for status)

async function fetchDrawResult(raffleId: string): Promise<DrawResult> {
    await new Promise(r => setTimeout(r, 500));
    const now = Date.now();
    return {
        raffle_id: raffleId,
        status: 'completed',           // try 'in_progress' to simulate live
        draw_type: 'ranked',
        reveal_order: 'forward',
        winner_count: 3,
        draw_started_at: { Time: new Date(now).toISOString(), Valid: true },
        draw_duration_ms: 16000,
        total_tickets: 2000,
        total_participants: 640,
        seed: { String: 'a3f9c2e8b1d4...', Valid: true },
        verification_url: { String: 'https://rafflegood.com/verify/abc', Valid: true },
        winners: [
            {
                pull_index: 0, rank: 1, ticket_number: 42,
                user_id: { UUID: 'u-x', Valid: true },
                masked_name: 'M••• R•••', is_current_user: false,
                revealed_at_ms: 4000,
                prize: { rank: 1, title: '$2,400 vacation package', description: { String: '7-night beachfront stay', Valid: true }, value_cents: 240000, image_url: { String: '', Valid: false } },
            },
            {
                pull_index: 1, rank: 2, ticket_number: 88,
                user_id: { UUID: 'u-me', Valid: true },
                masked_name: 'J••• D•••', is_current_user: true,
                revealed_at_ms: 9000,
                prize: { rank: 2, title: '$500 gift card', description: { String: '', Valid: false }, value_cents: 50000, image_url: { String: '', Valid: false } },
            },
            {
                pull_index: 2, rank: 3, ticket_number: 13,
                user_id: { UUID: 'u-y', Valid: true },
                masked_name: 'A••• S•••', is_current_user: false,
                revealed_at_ms: 14000,
                prize: { rank: 3, title: '$100 gift card', description: { String: '', Valid: false }, value_cents: 10000, image_url: { String: '', Valid: false } },
            },
        ],
    };
}

async function fetchLiveState(raffleId: string): Promise<DrawLiveState> {
    return { raffle_id: raffleId, watchers_now: 1284, is_live: true };
}

// Sample ticket numbers to scatter in the drum (visual only)
function sampleDrumTickets(result: DrawResult | null): number[] {
    if (!result) return [12, 88, 42, 71, 34, 19, 56];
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
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        const [res, liveState] = await Promise.all([
            fetchDrawResult(id!),
            fetchLiveState(id!),
        ]);
        setResult(res);
        setLive(liveState);
        setLoading(false);
    }, [id]);

    useEffect(() => { load(); }, [load]);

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
                    Coastal Reef Restoration Fund
                </Text>
                <Text style={styles.raffleOrg}>Ocean Rescue Alliance</Text>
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
                            {result.total_participants.toLocaleString()} participants · {result.total_tickets.toLocaleString()} tickets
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
                    <TouchableOpacity
                        style={styles.verifyRow}
                        onPress={() => { /* Linking.openURL(verification_url) */ }}
                    >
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
