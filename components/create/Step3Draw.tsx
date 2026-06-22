import React, { useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
    RaffleFormState, PullingStrategy, PrizeTierInput,
} from '../../lib/definitions/raffle/CreateRaffle';

// Reused draw-config components built earlier
import { DrawTypePicker } from '../draw/DrawTypePicker';
import { WinnerCountStepper } from '../draw/WinnerCountStepper';
import { PrizeTierEditor } from '../draw/PrizeTierEditor';

import { needsPrizePerRank, defaultConfigForType } from '../../lib/definitions/draw/DrawConfig';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

const PURPLE = '#534AB7';

interface Step3Props {
    form: RaffleFormState;
    update: (patch: Partial<RaffleFormState>) => void;
}

// Build prize tiers sized to winner count, preserving typed values
function buildTiers(count: number, existing: PrizeTierInput[]): PrizeTierInput[] {
    return Array.from({ length: count }, (_, i) => {
        const rank = i + 1;
        return existing.find(t => t.rank === rank) ?? { rank, title: '' };
    });
}

export const Step3Draw: React.FC<Step3Props> = ({ form, update }) => {
    const { draw } = form;
    const sharedPrize = !needsPrizePerRank(draw.draw_type);
    const isSingle = draw.draw_type === 'single';
    const isCountdown = draw.draw_type === 'countdown';

    const handleTypeChange = useCallback((type: PullingStrategy) => {
        const defaults = defaultConfigForType(type);
        const count = defaults.winner_count ?? 1;
        update({
            draw: {
                draw_type: type,
                winner_count: count,
                prize_tiers: buildTiers(needsPrizePerRank(type) ? count : 1, draw.prize_tiers),
            },
        });
    }, [draw.prize_tiers, update]);

    const handleCountChange = useCallback((count: number) => {
        update({
            draw: {
                ...draw,
                winner_count: count,
                prize_tiers: needsPrizePerRank(draw.draw_type)
                    ? buildTiers(count, draw.prize_tiers)
                    : draw.prize_tiers,
            },
        });
    }, [draw, update]);

    const handleTierChange = useCallback((rank: number, title: string) => {
        update({
            draw: {
                ...draw,
                prize_tiers: draw.prize_tiers.map(t => t.rank === rank ? { ...t, title } : t),
            },
        });
    }, [draw, update]);

    // Adapt prize tiers to the PrizeTierEditor's expected shape
    const editorTiers = draw.prize_tiers.map(t => ({
        rank: t.rank,
        title: t.title,
        description: { String: '', Valid: false },
        value_cents: null,
        image_url: { String: '', Valid: false },
    }));

    return (
        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}
            keyboardShouldPersistTaps="handled"
        >
            {/* Draw type */}
            <View style={styles.field}>
                <Text style={styles.label}>How will winners be drawn?</Text>
                <DrawTypePicker value={draw.draw_type} onChange={handleTypeChange} />
            </View>

            {/* Winner count */}
            {!isSingle && (
                <View style={styles.field}>
                    <Text style={styles.label}>Number of winners</Text>
                    <WinnerCountStepper
                        value={draw.winner_count}
                        min={2}
                        max={50}
                        onChange={handleCountChange}
                    />
                </View>
            )}

            {/* Prizes */}
            <View style={styles.field}>
                <Text style={styles.label}>{sharedPrize ? 'Prize' : 'Prizes by rank'}</Text>
                <PrizeTierEditor
                    tiers={editorTiers}
                    sharedPrize={sharedPrize}
                    onChangeTier={handleTierChange}
                />
                {isCountdown && (
                    <Text style={styles.hint}>
                        In a countdown draw, tickets are pulled and eliminated. The last
                        ticket remaining wins 1st place.
                    </Text>
                )}
            </View>

            {/* Schedule note — no date set at creation */}
            <View style={styles.scheduleNote}>
                <Ionicons name="time-outline" size={16} color={PURPLE} style={{ flexShrink: 0, marginTop: 1 }} />
                <Text style={styles.scheduleNoteText}>
                    No draw date needed yet. Your raffle sells until all tickets are gone, then
                    you'll schedule the draw. We'll remind you when it's time.
                </Text>
            </View>

            {/* Fairness note */}
            <View style={styles.fairnessNote}>
                <Ionicons name="shield-checkmark-outline" size={16} color={Colors.primaryDark} style={{ flexShrink: 0, marginTop: 1 }} />
                <Text style={styles.fairnessText}>
                    Winners are chosen by a provably fair algorithm. A verification code is
                    published before the draw so anyone can confirm the result wasn't tampered with.
                </Text>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    body: { padding: Spacing.xl, gap: Spacing.xl, paddingBottom: 40 },
    field: { gap: Spacing.sm },
    label: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    hint: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        lineHeight: 16,
        marginTop: 2,
    },
    scheduleNote: {
        flexDirection: 'row',
        gap: Spacing.sm,
        backgroundColor: '#EEEDFE',
        borderWidth: 0.5,
        borderColor: '#CECBF6',
        borderRadius: Radius.lg,
        padding: Spacing.md,
    },
    scheduleNoteText: {
        flex: 1,
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: '#3C3489',
        lineHeight: 16,
    },
    fairnessNote: {
        flexDirection: 'row',
        gap: Spacing.sm,
        backgroundColor: Colors.primaryBg,
        borderWidth: 0.5,
        borderColor: Colors.primaryLight,
        borderRadius: Radius.lg,
        padding: Spacing.md,
    },
    fairnessText: {
        flex: 1,
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.primaryDark,
        lineHeight: 16,
    },
});
