import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Nonprofit } from '../../lib/definitions/raffles/GetRaffleByID';
import { nullStr } from '../../lib/definitions/nullValues';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface NonprofitCardProps {
    nonprofit: Nonprofit;
}

export const NonprofitCard: React.FC<NonprofitCardProps> = ({ nonprofit }) => {
    const description = nullStr(nonprofit.description);
    const website = nullStr(nonprofit.website);
    const phone = nullStr(nonprofit.phone);
    const address = nullStr(nonprofit.address);
    const ein = nullStr(nonprofit.ein);

    // Initials from org name (up to 2 chars)
    const initials = nonprofit.name
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .join('');

    const openWebsite = () => {
        if (!website) return;
        const url = website.startsWith('http') ? website : `https://${website}`;
        Linking.openURL(url);
    };

    const callPhone = () => {
        if (!phone) return;
        Linking.openURL(`tel:${phone}`);
    };

    const openMaps = () => {
        if (!address) return;
        Linking.openURL(`https://maps.google.com/?q=${encodeURIComponent(address)}`);
    };

    const rows: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress?: () => void }[] = [
        website ? { icon: 'globe-outline', label: website, onPress: openWebsite } : null,
        phone ? { icon: 'call-outline', label: phone, onPress: callPhone } : null,
        address ? { icon: 'location-outline', label: address, onPress: openMaps } : null,
    ].filter(Boolean) as any;

    return (
        <View style={styles.card}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.logoCircle}>
                    <Text style={styles.logoText}>{initials}</Text>
                </View>
                <View style={styles.headerText}>
                    <Text style={styles.orgName}>{nonprofit.name}</Text>
                    {ein ? (
                        <Text style={styles.ein}>EIN: {ein} · Verified 501(c)(3)</Text>
                    ) : (
                        <Text style={styles.ein}>Verified nonprofit</Text>
                    )}
                </View>
            </View>

            {/* Description */}
            {description ? (
                <View style={styles.descSection}>
                    <Text style={styles.desc}>{description}</Text>
                </View>
            ) : null}

            {/* Contact rows */}
            {rows.length > 0 && (
                <View style={styles.contactSection}>
                    {rows.map((row, i) => (
                        <TouchableOpacity
                            key={row.icon}
                            style={[styles.contactRow, i < rows.length - 1 && styles.rowBorder]}
                            onPress={row.onPress}
                            activeOpacity={row.onPress ? 0.7 : 1}
                        >
                            <Ionicons name={row.icon} size={15} color={Colors.textTertiary} />
                            <Text
                                style={[styles.contactLabel, row.onPress && styles.contactLabelLink]}
                                numberOfLines={1}
                            >
                                {row.label}
                            </Text>
                            {row.onPress && (
                                <Ionicons name="chevron-forward" size={13} color={Colors.textTertiary} style={styles.chevron} />
                            )}
                        </TouchableOpacity>
                    ))}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: Colors.border,
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        padding: Spacing.md,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.borderMuted,
    },
    logoCircle: {
        width: 44,
        height: 44,
        borderRadius: Radius.md,
        backgroundColor: Colors.primaryBg,
        borderWidth: 0.5,
        borderColor: Colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    logoText: {
        fontSize: Typography.size.md,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primaryDark,
    },
    headerText: { flex: 1 },
    orgName: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    ein: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    descSection: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.borderMuted,
    },
    desc: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textSecondary,
        lineHeight: 19,
    },
    contactSection: { paddingHorizontal: Spacing.md },
    contactRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        paddingVertical: Spacing.md,
    },
    rowBorder: {
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.borderMuted,
    },
    contactLabel: {
        flex: 1,
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textSecondary,
    },
    contactLabelLink: {
        color: Colors.primary,
    },
    chevron: { marginLeft: 'auto' },
});
