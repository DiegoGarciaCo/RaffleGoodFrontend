import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Typography, Radius } from '../../theme/colors';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

interface TabIconProps {
    icon: IoniconName;
    iconFocused: IoniconName;
    focused: boolean;
    color: string;
    dotColor?: string;
}

export function TabIcon({ icon, iconFocused, focused, color, dotColor }: TabIconProps) {
    return (
        <View style={styles.wrap}>
            <Ionicons name={focused ? iconFocused : icon} size={23} color={color} />
            {focused && <View style={[styles.dot, dotColor ? { backgroundColor: dotColor } : undefined]} />}
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { alignItems: 'center', gap: 2, paddingHorizontal: 4 },
    label: { fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.sansMedium },
    dot: { width: 4, height: 4, borderRadius: Radius.full, marginTop: 1 },
});
