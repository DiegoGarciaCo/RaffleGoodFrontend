import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography } from '../../theme/colors';

interface OrgTagProps {
    name: string;
    verified?: boolean;
    size?: 'sm' | 'md';
}

export const OrgTag: React.FC<OrgTagProps> = ({
    name,
    verified = true,
    size = 'md',
}) => {
    const fontSize = size === 'sm' ? Typography.size.xs : Typography.size.sm;
    const iconSize = size === 'sm' ? 11 : 13;

    return (
        <View style={styles.row}>
            {verified && (
                <Ionicons
                    name="checkmark-circle"
                    size={iconSize}
                    color={Colors.primary}
                    style={styles.icon}
                />
            )}
            <Text style={[styles.name, { fontSize, color: Colors.primary }]}>
                {name}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },
    icon: {
        marginTop: 0.5,
    },
    name: {
        fontFamily: Typography.fontFamily.sansMedium,
    },
});
