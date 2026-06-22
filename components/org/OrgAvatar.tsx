import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Radius, Typography } from '../../theme/colors';

interface OrgAvatarProps {
    name: string;
    logoUrl?: string | null;
    size?: number;
}

export const OrgAvatar: React.FC<OrgAvatarProps> = ({ name, logoUrl, size = 64 }) => {
    const initials = name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(w => w[0].toUpperCase())
        .join('');

    return (
        <View style={[
            styles.wrap,
            { width: size, height: size, borderRadius: size * 0.22 },
        ]}>
            {logoUrl ? (
                <Image
                    source={{ uri: logoUrl }}
                    style={{ width: size, height: size, borderRadius: size * 0.22 }}
                    resizeMode="cover"
                />
            ) : (
                <Text style={[styles.initials, { fontSize: size * 0.3 }]}>{initials}</Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    wrap: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.35)',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    initials: {
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: '#fff',
    },
});
