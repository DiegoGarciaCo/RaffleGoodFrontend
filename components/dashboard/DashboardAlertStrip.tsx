import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DashboardAlert } from '../../lib/definitions/nonprofit/Dashboard';
import { alertIcon } from '../../utils/dashboardHelpers';
import { Spacing, Radius, Typography } from '../../theme/colors';

interface DashboardAlertStripProps {
    alerts: DashboardAlert[];
    onPress: (alert: DashboardAlert) => void;
}

export const DashboardAlertStrip: React.FC<DashboardAlertStripProps> = ({
    alerts, onPress,
}) => {
    if (!alerts.length) return null;

    // Show the most urgent alert (first in the list — backend should sort by urgency)
    const alert = alerts[0];

    return (
        <TouchableOpacity
            style={styles.strip}
            onPress={() => onPress(alert)}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={alert.message}
        >
            <Ionicons
                name={alertIcon(alert.type) as any}
                size={17}
                color="#854F0B"
                style={{ flexShrink: 0 }}
            />
            <Text style={styles.message} numberOfLines={2}>{alert.message}</Text>
            <View style={styles.cta}>
                <Text style={styles.ctaText}>View</Text>
                <Ionicons name="chevron-forward" size={12} color="#534AB7" />
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    strip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        backgroundColor: '#FAEEDA',
        borderWidth: 0.5,
        borderColor: '#FAC775',
        borderRadius: Radius.lg,
        padding: Spacing.md,
    },
    message: {
        flex: 1,
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: '#633806',
        lineHeight: 17,
    },
    cta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        flexShrink: 0,
    },
    ctaText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: '#534AB7',
    },
});
