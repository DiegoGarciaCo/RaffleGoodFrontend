import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Colors, Radius, Typography } from '../../theme/colors';

interface ProfileAvatarProps {
    firstName: string;
    lastName: string;
    avatarUrl?: string | null;
    size?: number;
}

export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
    firstName,
    lastName,
    avatarUrl,
    size = 68,
}) => {
    const initials = `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase();

    return (
        <View style={[
            styles.wrap,
            { width: size, height: size, borderRadius: size / 2 },
        ]}>
            {avatarUrl ? (
                <Image
                    source={{ uri: avatarUrl }}
                    style={[
                        styles.img,
                        { width: size, height: size, borderRadius: size / 2 },
                    ]}
                    resizeMode="cover"
                />
            ) : (
                <Text style={[styles.initials, { fontSize: size * 0.3 }]}>
                    {initials}
                </Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    wrap: {
        backgroundColor: Colors.primaryLight,
        borderWidth: 2,
        borderColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    img: { position: 'absolute' },
    initials: {
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primaryDark,
    },
});
