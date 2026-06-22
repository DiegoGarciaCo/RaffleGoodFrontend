import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

const PURPLE = '#534AB7';

interface WizardFooterProps {
    onBack?: () => void;
    onNext: () => void;
    nextLabel?: string;
    showBack?: boolean;
    disabled?: boolean;
}

export const WizardFooter: React.FC<WizardFooterProps> = ({
    onBack, onNext, nextLabel = 'Continue', showBack = true, disabled = false,
}) => (
    <View style={styles.footer}>
        {showBack && onBack && (
            <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
                <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
        )}
        <TouchableOpacity
            style={[styles.nextBtn, disabled && styles.nextBtnDisabled]}
            onPress={onNext}
            activeOpacity={0.85}
            disabled={disabled}
        >
            <Text style={styles.nextText}>{nextLabel}</Text>
        </TouchableOpacity>
    </View>
);

const styles = StyleSheet.create({
    footer: {
        flexDirection: 'row',
        gap: Spacing.sm,
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.md,
        paddingBottom: Spacing.md,
        borderTopWidth: 0.5,
        borderTopColor: Colors.border,
        backgroundColor: Colors.surface,
    },
    backBtn: {
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.md,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.lg,
        alignItems: 'center',
        justifyContent: 'center',
    },
    backText: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textSecondary,
    },
    nextBtn: {
        flex: 1,
        backgroundColor: PURPLE,
        paddingVertical: Spacing.md,
        borderRadius: Radius.lg,
        alignItems: 'center',
        justifyContent: 'center',
    },
    nextBtnDisabled: { opacity: 0.4 },
    nextText: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: '#fff',
    },
});
