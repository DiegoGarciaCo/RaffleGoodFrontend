import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

const PURPLE = '#534AB7';

interface WizardProgressProps {
    step: number;          // 1-based current step
    totalSteps: number;
    onBack: () => void;    // back arrow (or close on step 1)
    isFirstStep: boolean;
}

export const WizardProgress: React.FC<WizardProgressProps> = ({
    step, totalSteps, onBack, isFirstStep,
}) => (
    <View style={styles.header}>
        <View style={styles.row}>
            <TouchableOpacity
                style={styles.iconBtn}
                onPress={onBack}
                accessibilityLabel={isFirstStep ? 'Close' : 'Back'}
            >
                <Ionicons
                    name={isFirstStep ? 'close' : 'arrow-back'}
                    size={20}
                    color={Colors.textPrimary}
                />
            </TouchableOpacity>
            <Text style={styles.title}>New raffle</Text>
            <Text style={styles.stepText}>{step} of {totalSteps}</Text>
        </View>

        <View style={styles.progress}>
            {Array.from({ length: totalSteps }, (_, i) => (
                <View
                    key={i}
                    style={[
                        styles.dot,
                        i < step ? styles.dotActive : styles.dotInactive,
                    ]}
                />
            ))}
        </View>
    </View>
);

const styles = StyleSheet.create({
    header: {
        backgroundColor: Colors.surface,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.border,
        paddingHorizontal: Spacing.md,
        paddingBottom: Spacing.md,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Spacing.md,
    },
    iconBtn: {
        width: 38, height: 38,
        alignItems: 'center', justifyContent: 'center',
    },
    title: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    stepText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        width: 38,
        textAlign: 'right',
    },
    progress: {
        flexDirection: 'row',
        gap: 4,
        paddingHorizontal: Spacing.sm,
    },
    dot: {
        flex: 1,
        height: 3,
        borderRadius: Radius.full,
    },
    dotActive: { backgroundColor: PURPLE },
    dotInactive: { backgroundColor: Colors.borderMuted },
});
