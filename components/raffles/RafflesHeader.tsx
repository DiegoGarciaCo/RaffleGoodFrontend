import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Typography, Spacing, Radius } from '../../theme/colors';

const PURPLE = '#534AB7';

interface RafflesHeaderProps {
    counts: { active: number; drafts: number; completed: number };
    onNewRaffle: () => void;
}

export const RafflesHeader: React.FC<RafflesHeaderProps> = ({ counts, onNewRaffle }) => (
    <View style={styles.hero}>
        <View style={styles.topRow}>
            <Text style={styles.title}>Raffles</Text>
            <TouchableOpacity style={styles.newBtn} onPress={onNewRaffle} activeOpacity={0.8}>
                <Ionicons name="add" size={16} color="#fff" />
                <Text style={styles.newBtnText}>New raffle</Text>
            </TouchableOpacity>
        </View>
        <View style={styles.statsRow}>
            {[
                { value: counts.active, label: 'Active' },
                { value: counts.drafts, label: 'Drafts' },
                { value: counts.completed, label: 'Completed' },
            ].map(s => (
                <View key={s.label} style={styles.statTile}>
                    <Text style={styles.statVal}>{s.value}</Text>
                    <Text style={styles.statLbl}>{s.label}</Text>
                </View>
            ))}
        </View>
    </View>
);

const styles = StyleSheet.create({
    hero: {
        backgroundColor: PURPLE,
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.md,
        paddingBottom: Spacing.xxl,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    title: {
        fontSize: Typography.size.xxl,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: '#fff',
    },
    newBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(255,255,255,0.18)',
        borderRadius: Radius.full,
        paddingHorizontal: Spacing.md,
        paddingVertical: 7,
    },
    newBtnText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: '#fff',
    },
    statsRow: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    statTile: {
        flex: 1,
        backgroundColor: 'rgba(255,255,255,0.12)',
        borderRadius: Radius.md,
        padding: Spacing.md,
        alignItems: 'center',
    },
    statVal: {
        fontSize: Typography.size.xl,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: '#fff',
    },
    statLbl: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: 'rgba(255,255,255,0.65)',
        marginTop: 2,
    },
});
