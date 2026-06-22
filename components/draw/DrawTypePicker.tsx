import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { DrawType } from '../../lib/definitions/draw/DrawConfig';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

const NP_PURPLE = '#534AB7';
const NP_PURPLE_BG = '#EEEDFE';

interface DrawTypeOption {
    type: DrawType;
    name: string;
    desc: string;
}

const OPTIONS: DrawTypeOption[] = [
    { type: 'single', name: 'Single winner', desc: 'One ticket, one prize' },
    { type: 'ranked', name: 'Ranked prizes', desc: 'Each winner gets a different prize by pull order' },
    { type: 'multiple_equal', name: 'Multiple equal winners', desc: 'Several winners, all the same prize' },
    { type: 'countdown', name: 'Countdown (last wins)', desc: 'Suspense format — the final ticket takes the grand prize' },
];

interface DrawTypePickerProps {
    value: DrawType;
    onChange: (type: DrawType) => void;
}

export const DrawTypePicker: React.FC<DrawTypePickerProps> = ({ value, onChange }) => (
    <View style={styles.grid}>
        {OPTIONS.map(opt => {
            const active = opt.type === value;
            return (
                <TouchableOpacity
                    key={opt.type}
                    style={[styles.opt, active && styles.optActive]}
                    onPress={() => onChange(opt.type)}
                    activeOpacity={0.8}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                >
                    <View style={[styles.radio, active && styles.radioActive]} />
                    <View style={styles.info}>
                        <Text style={styles.name}>{opt.name}</Text>
                        <Text style={styles.desc}>{opt.desc}</Text>
                    </View>
                </TouchableOpacity>
            );
        })}
    </View>
);

const styles = StyleSheet.create({
    grid: { gap: Spacing.sm },
    opt: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.lg,
        padding: Spacing.md,
        backgroundColor: Colors.surface,
    },
    optActive: {
        borderWidth: 1.5,
        borderColor: NP_PURPLE,
        backgroundColor: NP_PURPLE_BG,
    },
    radio: {
        width: 18,
        height: 18,
        borderRadius: Radius.full,
        borderWidth: 1.5,
        borderColor: Colors.border,
        flexShrink: 0,
    },
    radioActive: {
        borderWidth: 5,
        borderColor: NP_PURPLE,
    },
    info: { flex: 1, gap: 1 },
    name: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    desc: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        lineHeight: 15,
    },
});
