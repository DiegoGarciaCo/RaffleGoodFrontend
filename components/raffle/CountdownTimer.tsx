import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NullTime } from '../../lib/definitions/nullValues';
import { getTimeRemaining, formatDrawDate, TimeRemaining } from '../../utils/raffleHelpers';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface CountdownTimerProps {
    drawAt: NullTime;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ drawAt }) => {
    const [remaining, setRemaining] = useState<TimeRemaining | null>(getTimeRemaining(drawAt));

    useEffect(() => {
        if (!drawAt.Valid) return;
        const id = setInterval(() => setRemaining(getTimeRemaining(drawAt)), 1000);
        return () => clearInterval(id);
    }, [drawAt]);

    if (!remaining) {
        return (
            <View style={styles.wrapper}>
                <Text style={styles.drawLabel}>Draw date</Text>
                <Text style={styles.tbd}>TBD</Text>
            </View>
        );
    }

    if (remaining.expired) {
        return (
            <View style={styles.wrapper}>
                <Text style={styles.drawLabel}>This raffle has drawn</Text>
            </View>
        );
    }

    const units = [
        { value: remaining.days, label: 'Days' },
        { value: remaining.hours, label: 'Hrs' },
        { value: remaining.minutes, label: 'Min' },
        { value: remaining.seconds, label: 'Sec' },
    ];

    return (
        <View style={styles.wrapper}>
            <Text style={styles.drawLabel}>Drawing on {formatDrawDate(drawAt)}</Text>
            <View style={styles.units}>
                {units.map(({ value, label }, i) => (
                    <React.Fragment key={label}>
                        <View style={styles.unit}>
                            <Text style={styles.value}>{String(value).padStart(2, '0')}</Text>
                            <Text style={styles.unitLabel}>{label}</Text>
                        </View>
                        {i < units.length - 1 && (
                            <Text style={styles.colon}>:</Text>
                        )}
                    </React.Fragment>
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        backgroundColor: Colors.primaryBg,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: Colors.primaryLight,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.xl,
        alignItems: 'center',
        gap: Spacing.sm,
    },
    drawLabel: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.primaryDark,
    },
    units: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    unit: {
        alignItems: 'center',
        minWidth: 52,
    },
    value: {
        fontSize: 26,
        fontFamily: Typography.fontFamily.serif,
        color: Colors.primaryDark,
        lineHeight: 30,
    },
    unitLabel: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.primary,
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },
    colon: {
        fontSize: 20,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primaryLight,
        marginBottom: 12,
    },
    tbd: {
        fontSize: Typography.size.xl,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textSecondary,
    },
});
