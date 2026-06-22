import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NullTime } from '../../lib/definitions/nullValues';
import { Colors, Spacing, Typography } from '../../theme/colors';

interface TimeLeft {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    expired: boolean;
    urgent: boolean; // < 24 hours
}

function getTimeLeft(drawAt: NullTime): TimeLeft | null {
    if (!drawAt.Valid) return null;
    const diff = new Date(drawAt.Time).getTime() - Date.now();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true, urgent: false };
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return { days, hours, minutes, seconds, expired: false, urgent: diff < 86400000 };
}

interface TicketCountdownProps {
    drawAt: NullTime;
}

export const TicketCountdown: React.FC<TicketCountdownProps> = ({ drawAt }) => {
    const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(getTimeLeft(drawAt));

    useEffect(() => {
        if (!drawAt.Valid) return;
        const id = setInterval(() => setTimeLeft(getTimeLeft(drawAt)), 1000);
        return () => clearInterval(id);
    }, [drawAt]);

    if (!timeLeft) return null;

    if (timeLeft.expired) {
        return (
            <View style={styles.wrap}>
                <Text style={styles.expiredText}>Draw complete</Text>
            </View>
        );
    }

    const accent = timeLeft.urgent ? Colors.warning : Colors.primary;
    const accentBg = timeLeft.urgent ? Colors.warningBg : Colors.primaryBg;

    const units = [
        { value: timeLeft.days, label: 'DAYS' },
        { value: timeLeft.hours, label: 'HRS' },
        { value: timeLeft.minutes, label: 'MIN' },
        { value: timeLeft.seconds, label: 'SEC' },
    ];

    return (
        <View style={[styles.wrap, { backgroundColor: accentBg }]}>
            {units.map(({ value, label }, i) => (
                <React.Fragment key={label}>
                    <View style={styles.unit}>
                        <Text style={[styles.num, { color: accent }]}>
                            {String(value).padStart(2, '0')}
                        </Text>
                        <Text style={[styles.sub, { color: accent }]}>{label}</Text>
                    </View>
                    {i < units.length - 1 && (
                        <Text style={[styles.sep, { color: accent, opacity: 0.4 }]}>:</Text>
                    )}
                </React.Fragment>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    wrap: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
        borderTopWidth: 0.5,
        borderTopColor: Colors.borderMuted,
        gap: 2,
    },
    unit: { alignItems: 'center', minWidth: 36 },
    num: {
        fontSize: Typography.size.lg,
        fontFamily: Typography.fontFamily.sansSemiBold,
        lineHeight: 20,
    },
    sub: {
        fontSize: 8,
        fontFamily: Typography.fontFamily.sansSemiBold,
        letterSpacing: 0.5,
        marginTop: 1,
    },
    sep: {
        fontSize: Typography.size.lg,
        fontFamily: Typography.fontFamily.sansSemiBold,
        marginBottom: 10,
    },
    expiredText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textTertiary,
        paddingVertical: Spacing.sm,
    },
});
