import React, { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Colors, Radius, Typography, Spacing } from '../../theme/colors';

interface FollowButtonProps {
    initialFollowing?: boolean;
    onToggle?: (following: boolean) => void;
    size?: 'sm' | 'md';
}

export const FollowButton: React.FC<FollowButtonProps> = ({
    initialFollowing = false,
    onToggle,
    size = 'sm',
}) => {
    const [following, setFollowing] = useState(initialFollowing);

    const handlePress = () => {
        const next = !following;
        setFollowing(next);
        onToggle?.(next);
    };

    const isSmall = size === 'sm';

    return (
        <TouchableOpacity
            style={[
                styles.btn,
                following ? styles.btnFollowing : styles.btnFollow,
                isSmall ? styles.btnSm : styles.btnMd,
            ]}
            onPress={handlePress}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={following ? 'Unfollow organization' : 'Follow organization'}
            accessibilityState={{ checked: following }}
        >
            <Text style={[
                styles.label,
                following ? styles.labelFollowing : styles.labelFollow,
                { fontSize: isSmall ? Typography.size.xs : Typography.size.sm },
            ]}>
                {following ? 'Following' : 'Follow'}
            </Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    btn: {
        borderRadius: Radius.full,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 0.5,
    },
    btnSm: { paddingHorizontal: Spacing.md, paddingVertical: 5, minWidth: 68 },
    btnMd: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, minWidth: 90 },
    btnFollow: {
        backgroundColor: Colors.surface,
        borderColor: Colors.primary,
    },
    btnFollowing: {
        backgroundColor: Colors.primaryBg,
        borderColor: Colors.primaryLight,
    },
    label: { fontFamily: Typography.fontFamily.sansSemiBold },
    labelFollow: { color: Colors.primary },
    labelFollowing: { color: Colors.primaryDark },
});
