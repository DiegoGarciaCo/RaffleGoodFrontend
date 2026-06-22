import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface WinnerCountStepperProps {
    value: number;
    min?: number;
    max?: number;
    onChange: (value: number) => void;
}

export const WinnerCountStepper: React.FC<WinnerCountStepperProps> = ({
    value, min = 1, max = 50, onChange,
}) => {
    const dec = () => onChange(Math.max(min, value - 1));
    const inc = () => onChange(Math.min(max, value + 1));

    return (
        <View style={styles.row}>
            <View style={styles.stepper}>
                <TouchableOpacity
                    style={[styles.btn, value <= min && styles.btnDisabled]}
                    onPress={dec}
                    disabled={value <= min}
                    activeOpacity={0.7}
                >
                    <Ionicons name="remove" size={20} color={value <= min ? Colors.textTertiary : Colors.textPrimary} />
                </TouchableOpacity>
                <View style={styles.valBox}>
                    <Text style={styles.val}>{value}</Text>
                </View>
                <TouchableOpacity
                    style={[styles.btn, value >= max && styles.btnDisabled]}
                    onPress={inc}
                    disabled={value >= max}
                    activeOpacity={0.7}
                >
                    <Ionicons name="add" size={20} color={value >= max ? Colors.textTertiary : Colors.textPrimary} />
                </TouchableOpacity>
            </View>
            <Text style={styles.caption}>
                winner{value !== 1 ? 's' : ''} will be drawn
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
    stepper: {
        flexDirection: 'row',
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.md,
        overflow: 'hidden',
    },
    btn: {
        width: 40, height: 40,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: Colors.surface,
    },
    btnDisabled: { opacity: 0.4 },
    valBox: {
        width: 48,
        alignItems: 'center', justifyContent: 'center',
        borderLeftWidth: 0.5, borderRightWidth: 0.5,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
    },
    val: {
        fontSize: Typography.size.lg,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    caption: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
});
