import React from 'react';
import {
    View, Text, TouchableOpacity,
    StyleSheet, Share, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ManagedRaffle } from '../../lib/definitions/nonprofit/ManagedRaffle';
import {
    statusLabel, statusColors, soldPercent,
    formatPrice, formatRaised, formatDrawDate,
} from '../../utils/managedRaffleHelpers';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

const PURPLE = '#534AB7';

interface ManagedRaffleCardProps {
    raffle: ManagedRaffle;
    onEdit: (id: string) => void;
    onStats: (id: string) => void;
    onViewDraw: (id: string) => void;
    onPublish: (id: string) => void;
    onDelete: (id: string) => void;
    onDuplicate: (id: string) => void;
    onExport: (id: string) => void;
    onShare: (id: string) => void;
}

export const ManagedRaffleCard: React.FC<ManagedRaffleCardProps> = ({
    raffle,
    onEdit, onStats, onViewDraw,
    onPublish, onDelete, onDuplicate, onExport, onShare,
}) => {
    const sc = statusColors(raffle.status);
    const percent = soldPercent(raffle);
    const hasMax = raffle.max_tickets != null;
    const isDraft = raffle.status === 'draft';
    const isCompleted = raffle.status === 'completed' || raffle.status === 'cancelled';
    const isDrawing = raffle.status === 'drawing';

    const handleContextMenu = () => {
        const options = buildOptions();
        Alert.alert(raffle.title, undefined, [
            ...options,
            { text: 'Cancel', style: 'cancel' },
        ]);
    };

    const buildOptions = () => {
        const opts: { text: string; onPress: () => void; style?: 'default' | 'destructive' | 'cancel' }[] = [];
        opts.push({ text: 'Edit', onPress: () => onEdit(raffle.id) });
        if (!isDraft) opts.push({ text: 'View stats', onPress: () => onStats(raffle.id) });
        if (isCompleted || isDrawing) opts.push({ text: 'View draw results', onPress: () => onViewDraw(raffle.id) });
        if (!isDraft) opts.push({ text: 'Share', onPress: () => onShare(raffle.id) });
        if (!isDraft) opts.push({ text: 'Export ticket data', onPress: () => onExport(raffle.id) });
        opts.push({ text: 'Duplicate raffle', onPress: () => onDuplicate(raffle.id) });
        if (isDraft) opts.push({
            text: 'Delete draft', style: 'destructive', onPress: () => {
                Alert.alert('Delete draft', 'Are you sure? This cannot be undone.', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Delete', style: 'destructive', onPress: () => onDelete(raffle.id) },
                ]);
            }
        });
        return opts;
    };

    return (
        <View style={[styles.card, isCompleted && styles.cardMuted]}>

            {/* Body */}
            <View style={styles.body}>

                {/* Top: title + context menu */}
                <View style={styles.topRow}>
                    <Text style={styles.title} numberOfLines={2}>{raffle.title}</Text>
                    <TouchableOpacity
                        style={styles.menuBtn}
                        onPress={handleContextMenu}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        accessibilityLabel="More options"
                    >
                        <Ionicons name="ellipsis-vertical" size={16} color={Colors.textSecondary} />
                    </TouchableOpacity>
                </View>

                {/* Status + date row */}
                <View style={styles.metaRow}>
                    <View style={[styles.statusPill, { backgroundColor: sc.bg }]}>
                        <Text style={[styles.statusText, { color: sc.text }]}>
                            {statusLabel(raffle.status)}
                        </Text>
                    </View>
                    <Text style={styles.metaText}>
                        {formatDrawDate(raffle.draw_at)} · {formatPrice(raffle.ticket_price)}
                    </Text>
                </View>

                {/* Draft: missing fields nudge */}
                {isDraft && !raffle.is_complete_draft && raffle.missing_fields.length > 0 && (
                    <View style={styles.draftNudge}>
                        <Ionicons name="alert-circle-outline" size={13} color={PURPLE} />
                        <Text style={styles.draftNudgeText}>
                            Finish setup: {raffle.missing_fields.join(', ')}
                        </Text>
                    </View>
                )}

                {/* Progress bar (active / ending_soon only) */}
                {(raffle.status === 'active' || raffle.status === 'ending_soon') && hasMax && (
                    <View style={styles.track}>
                        <View style={[styles.fill, {
                            width: `${percent}%` as any,
                            backgroundColor: sc.bar,
                        }]} />
                    </View>
                )}

                {/* Footer stats */}
                <View style={styles.footer}>
                    {!isDraft ? (
                        <>
                            <Text style={styles.footStat}>
                                <Text style={styles.footValue}>{raffle.tickets_sold.toLocaleString()}</Text>
                                {hasMax && <Text style={styles.footMuted}> / {raffle.max_tickets!.toLocaleString()}</Text>}
                                <Text style={styles.footMuted}> tickets</Text>
                            </Text>
                            <Text style={styles.footStat}>
                                <Text style={styles.footMuted}>Raised </Text>
                                <Text style={styles.footValue}>{formatRaised(raffle.raised)}</Text>
                            </Text>
                            {isCompleted && raffle.winner_count > 0 && (
                                <Text style={styles.footStat}>
                                    <Text style={styles.footValue}>{raffle.winner_count}</Text>
                                    <Text style={styles.footMuted}> winner{raffle.winner_count !== 1 ? 's' : ''}</Text>
                                </Text>
                            )}
                        </>
                    ) : (
                        <Text style={styles.footMuted}>Not published yet</Text>
                    )}
                </View>
            </View>

            {/* Inline action row — tailored to status */}
            <View style={styles.actions}>
                {isDraft ? (
                    <>
                        <ActionBtn icon="create-outline" label="Edit" color={PURPLE} onPress={() => onEdit(raffle.id)} />
                        <ActionBtn icon="send-outline" label="Publish" color={Colors.primary} onPress={() => onPublish(raffle.id)} />
                        <ActionBtn icon="trash-outline" label="Delete" color={Colors.danger} onPress={() => {
                            Alert.alert('Delete draft', 'Are you sure? This cannot be undone.', [
                                { text: 'Cancel', style: 'cancel' },
                                { text: 'Delete', style: 'destructive', onPress: () => onDelete(raffle.id) },
                            ]);
                        }} />
                    </>
                ) : isCompleted ? (
                    <>
                        <ActionBtn icon="trophy-outline" label="Draw" color={PURPLE} onPress={() => onViewDraw(raffle.id)} />
                        <ActionBtn icon="bar-chart-outline" label="Stats" color={Colors.textSecondary} onPress={() => onStats(raffle.id)} />
                        <ActionBtn icon="copy-outline" label="Duplicate" color={Colors.textSecondary} onPress={() => onDuplicate(raffle.id)} />
                    </>
                ) : isDrawing ? (
                    <>
                        <ActionBtn icon="eye-outline" label="Watch" color={Colors.primary} onPress={() => onViewDraw(raffle.id)} />
                        <ActionBtn icon="bar-chart-outline" label="Stats" color={Colors.textSecondary} onPress={() => onStats(raffle.id)} />
                        <ActionBtn icon="share-outline" label="Share" color={Colors.textSecondary} onPress={() => onShare(raffle.id)} />
                    </>
                ) : (
                    <>
                        <ActionBtn icon="create-outline" label="Edit" color={PURPLE} onPress={() => onEdit(raffle.id)} />
                        <ActionBtn icon="share-outline" label="Share" color={Colors.textSecondary} onPress={() => onShare(raffle.id)} />
                        <ActionBtn icon="bar-chart-outline" label="Stats" color={Colors.textSecondary} onPress={() => onStats(raffle.id)} />
                    </>
                )}
            </View>
        </View>
    );
};

// ─── Inline action button ──────────────────────────────────────────────────

function ActionBtn({ icon, label, color, onPress }: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    color: string;
    onPress: () => void;
}) {
    return (
        <TouchableOpacity
            style={styles.actionBtn}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <Ionicons name={icon} size={15} color={color} />
            <Text style={[styles.actionLabel, { color }]}>{label}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: Colors.border,
        overflow: 'hidden',
    },
    cardMuted: { opacity: 0.75 },

    body: {
        padding: Spacing.md,
        gap: Spacing.sm,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: Spacing.sm,
    },
    title: {
        flex: 1,
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        lineHeight: 20,
    },
    menuBtn: {
        width: 28, height: 28,
        borderRadius: Radius.sm,
        backgroundColor: Colors.background,
        borderWidth: 0.5,
        borderColor: Colors.border,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },

    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        flexWrap: 'wrap',
    },
    statusPill: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: Radius.full,
    },
    statusText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
    },
    metaText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },

    draftNudge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: '#EEEDFE',
        borderRadius: Radius.sm,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
    },
    draftNudgeText: {
        flex: 1,
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansMedium,
        color: PURPLE,
    },

    track: {
        height: 4,
        backgroundColor: Colors.borderMuted,
        borderRadius: Radius.full,
        overflow: 'hidden',
    },
    fill: {
        height: '100%',
        borderRadius: Radius.full,
    },

    footer: {
        flexDirection: 'row',
        gap: Spacing.md,
        flexWrap: 'wrap',
    },
    footStat: {
        fontSize: Typography.size.sm,
    },
    footValue: {
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    footMuted: {
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },

    actions: {
        flexDirection: 'row',
        borderTopWidth: 0.5,
        borderTopColor: Colors.borderMuted,
    },
    actionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        paddingVertical: Spacing.md,
        borderRightWidth: 0.5,
        borderRightColor: Colors.borderMuted,
    },
    actionLabel: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
    },
});
