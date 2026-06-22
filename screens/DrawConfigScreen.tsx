import React, { useState, useCallback } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity,
    StyleSheet, Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
    DrawType, DrawConfig, PrizeTier,
    defaultConfigForType, needsPrizePerRank,
} from '../lib/definitions/draw/DrawConfig';
import { DrawTypePicker } from '../components/draw/DrawTypePicker';
import { WinnerCountStepper } from '../components/draw/WinnerCountStepper';
import { PrizeTierEditor } from '../components/draw/PrizeTierEditor';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';

const NP_PURPLE = '#534AB7';

// Build a fresh prize-tier array sized to winner count
function buildTiers(count: number, existing: PrizeTier[]): PrizeTier[] {
    return Array.from({ length: count }, (_, i) => {
        const rank = i + 1;
        const prev = existing.find(t => t.rank === rank);
        return prev ?? {
            rank,
            title: '',
            description: { String: '', Valid: false },
            value_cents: null,
            image_url: { String: '', Valid: false },
        };
    });
}

export default function DrawConfigScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { raffleId } = useLocalSearchParams<{ raffleId: string }>();

    const [drawType, setDrawType] = useState<DrawType>('ranked');
    const [winnerCount, setWinnerCount] = useState(3);
    const [tiers, setTiers] = useState<PrizeTier[]>(buildTiers(3, []));

    const sharedPrize = !needsPrizePerRank(drawType);

    // Switching draw type resets the sensible defaults
    const handleTypeChange = useCallback((type: DrawType) => {
        const defaults = defaultConfigForType(type);
        const count = defaults.winner_count ?? 1;
        setDrawType(type);
        setWinnerCount(count);
        setTiers(prev => buildTiers(needsPrizePerRank(type) ? count : 1, prev));
    }, []);

    const handleCountChange = useCallback((count: number) => {
        setWinnerCount(count);
        if (needsPrizePerRank(drawType)) {
            setTiers(prev => buildTiers(count, prev));
        }
    }, [drawType]);

    const handleTierChange = useCallback((rank: number, title: string) => {
        setTiers(prev => prev.map(t => t.rank === rank ? { ...t, title } : t));
    }, []);

    const handleSave = () => {
        // Validation
        const activeTiers = sharedPrize ? tiers.slice(0, 1) : tiers;
        const missing = activeTiers.some(t => !t.title.trim());
        if (missing) {
            Alert.alert('Missing prizes', 'Please fill in a prize for every rank before saving.');
            return;
        }

        const config: Partial<DrawConfig> = {
            ...defaultConfigForType(drawType),
            winner_count: winnerCount,
            prize_tiers: activeTiers,
        };

        // TODO: POST /raffles/:raffleId/draw/config
        console.log('Saving draw config:', config);
        router.back();
    };

    const isSingle = drawType === 'single';
    const isCountdown = drawType === 'countdown';

    return (
        <View style={styles.screen}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
                <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={20} color={Colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Draw settings</Text>
                <View style={{ width: 38 }} />
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.body}
            >
                {/* Draw type */}
                <View style={styles.section}>
                    <Text style={styles.label}>Draw type</Text>
                    <DrawTypePicker value={drawType} onChange={handleTypeChange} />
                </View>

                {/* Winner count — hidden for single */}
                {!isSingle && (
                    <View style={styles.section}>
                        <Text style={styles.label}>Number of winners</Text>
                        <WinnerCountStepper
                            value={winnerCount}
                            min={2}
                            max={50}
                            onChange={handleCountChange}
                        />
                    </View>
                )}

                {/* Prizes */}
                <View style={styles.section}>
                    <Text style={styles.label}>
                        {sharedPrize ? 'Prize' : 'Prizes by rank'}
                    </Text>
                    <PrizeTierEditor
                        tiers={tiers}
                        sharedPrize={sharedPrize}
                        onChangeTier={handleTierChange}
                    />
                    {isCountdown && (
                        <Text style={styles.hint}>
                            In a countdown draw, tickets are pulled and eliminated. The last
                            ticket remaining wins 1st place — so rank 1 is the grand prize.
                        </Text>
                    )}
                </View>

                {/* Schedule */}
                <View style={styles.section}>
                    <Text style={styles.label}>Draw schedule</Text>
                    <View style={styles.scheduleCard}>
                        <View style={styles.scheduleRow}>
                            <View style={styles.scheduleLeft}>
                                <Ionicons name="calendar-outline" size={16} color={NP_PURPLE} />
                                <Text style={styles.scheduleText}>Auto-draw at close</Text>
                            </View>
                            <Text style={styles.scheduleVal}>Set on raffle</Text>
                        </View>
                    </View>
                    <Text style={styles.hint}>
                        The draw runs automatically when ticket sales close. No action needed from you.
                    </Text>
                </View>

                {/* Fairness note */}
                <View style={styles.fairnessNote}>
                    <Ionicons name="shield-checkmark-outline" size={16} color={Colors.primaryDark} />
                    <Text style={styles.fairnessText}>
                        Winners are picked by a provably fair algorithm. A verification code is
                        published before the draw so anyone can confirm the result wasn't tampered with.
                    </Text>
                </View>

                {/* Save */}
                <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
                    <Text style={styles.saveText}>Save draw settings</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.background },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.surface,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.border,
        paddingHorizontal: Spacing.md,
        paddingBottom: Spacing.md,
    },
    iconBtn: {
        width: 38, height: 38, borderRadius: Radius.full,
        backgroundColor: Colors.background,
        borderWidth: 0.5, borderColor: Colors.border,
        alignItems: 'center', justifyContent: 'center',
    },
    headerTitle: {
        fontSize: Typography.size.lg,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },

    body: {
        padding: Spacing.xl,
        gap: Spacing.xl,
        paddingBottom: 48,
    },
    section: { gap: Spacing.sm },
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

    scheduleCard: {
        backgroundColor: Colors.surface,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.lg,
        padding: Spacing.md,
    },
    scheduleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    scheduleLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
    scheduleText: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textPrimary,
    },
    scheduleVal: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansMedium,
        color: NP_PURPLE,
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

    saveBtn: {
        backgroundColor: NP_PURPLE,
        paddingVertical: Spacing.md,
        borderRadius: Radius.lg,
        alignItems: 'center',
    },
    saveText: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.white,
    },
});
