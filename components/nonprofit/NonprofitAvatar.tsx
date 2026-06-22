import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { NullString } from '../../lib/definitions/nullValues';
import { getInitials, getAvatarPalette } from '../../utils/nonprofitHelpers';
import { Typography } from '../../theme/colors';

interface NonprofitAvatarProps {
    name: string;
    image?: NullString | null;
    size?: number;
    radius?: number;
}

export const NonprofitAvatar: React.FC<NonprofitAvatarProps> = ({
    name,
    image,
    size = 44,
    radius = 10,
}) => {
    const palette = getAvatarPalette(name);
    const initials = getInitials(name);
    const hasImage = image?.Valid && image.String;

    return (
        <View style={[
            styles.wrap,
            {
                width: size, height: size,
                borderRadius: radius,
                backgroundColor: palette.bg,
            },
        ]}>
            {hasImage
                ? <Image
                    source={{ uri: image!.String }}
                    style={{ width: size, height: size, borderRadius: radius }}
                    resizeMode="cover"
                />
                : <Text style={[
                    styles.initials,
                    { color: palette.text, fontSize: size * 0.32 },
                ]}>
                    {initials}
                </Text>
            }
        </View>
    );
};

const styles = StyleSheet.create({
    wrap: {
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    initials: {
        fontFamily: Typography.fontFamily.sansSemiBold,
        letterSpacing: 0.5,
    },
});
