import React from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { Colors, Spacing, Typography } from '../../theme/colors';
import { RaffleCardMini, MiniRaffleData } from './RaffleCardMini';

interface EndingSoonSectionProps {
    raffles: MiniRaffleData[];
    onCardPress?: (id: string) => void;
    onSeeAllPress?: () => void;
}

export const EndingSoonSection: React.FC<EndingSoonSectionProps> = ({
    raffles,
    onCardPress,
    onSeeAllPress,
}) => {
    if (raffles.length === 0) return null;

    return (
        <View style={styles.wrapper}>
            {/* Section header */}
            <View style={styles.header}>
                <Text style={styles.title}>Ending soon</Text>
                <TouchableOpacity onPress={onSeeAllPress} activeOpacity={0.7}>
                    <Text style={styles.seeAll}>See all →</Text>
                </TouchableOpacity>
            </View>

            {/* Horizontal scroll */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {raffles.map((raffle) => (
                    <RaffleCardMini
                        key={raffle.id}
                        raffle={raffle}
                        onPress={onCardPress}
                    />
                ))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        marginBottom: Spacing.md,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
        marginBottom: Spacing.md,
    },
    title: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        letterSpacing: -0.1,
    },
    seeAll: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.primary,
    },
    scrollContent: {
        paddingHorizontal: Spacing.xl,
        gap: Spacing.md,
    },
});
