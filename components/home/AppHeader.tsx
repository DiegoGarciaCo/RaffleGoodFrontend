import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface AppHeaderProps {
    userInitials?: string;
    notificationCount?: number;
    onNotificationsPress?: () => void;
    onAvatarPress?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
    userInitials = 'JD',
    notificationCount = 0,
    onNotificationsPress,
    onAvatarPress,
}) => {
    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                {/* Logo */}
                <Text style={styles.logo}>
                    Raffle<Text style={styles.logoAccent}>Good</Text>
                </Text>

                {/* Right actions */}
                <View style={styles.actions}>
                    {/* Notification bell */}
                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={onNotificationsPress}
                        activeOpacity={0.7}
                        accessibilityLabel="Notifications"
                    >
                        <Ionicons name="notifications-outline" size={20} color={Colors.textSecondary} />
                        {notificationCount > 0 && (
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>
                                    {notificationCount > 9 ? '9+' : notificationCount}
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    {/* User avatar */}
                    <TouchableOpacity
                        style={styles.avatar}
                        onPress={onAvatarPress}
                        activeOpacity={0.7}
                        accessibilityLabel="Profile"
                    >
                        <Text style={styles.avatarText}>{userInitials}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        backgroundColor: Colors.surface,
    },
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.md,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.border,
        backgroundColor: Colors.surface,
    },
    logo: {
        fontFamily: Typography.fontFamily.serif,
        fontSize: Typography.size.xxxl,
        color: Colors.textPrimary,
        letterSpacing: -0.5,
    },
    logoAccent: {
        color: Colors.primary,
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    iconButton: {
        width: 36,
        height: 36,
        borderRadius: Radius.full,
        backgroundColor: Colors.background,
        borderWidth: 0.5,
        borderColor: Colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    badge: {
        position: 'absolute',
        top: -2,
        right: -2,
        minWidth: 16,
        height: 16,
        borderRadius: Radius.full,
        backgroundColor: Colors.danger,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 3,
        borderWidth: 1.5,
        borderColor: Colors.surface,
    },
    badgeText: {
        fontSize: 9,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.white,
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: Radius.full,
        backgroundColor: Colors.primaryLight,
        borderWidth: 0.5,
        borderColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primaryDark,
    },
});
