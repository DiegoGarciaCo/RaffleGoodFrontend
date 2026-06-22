import React, { useRef, useState } from 'react';
import {
    View, Image, ScrollView,
    Dimensions, StyleSheet, Text,
} from 'react-native';
import { Colors, Radius } from '../../theme/colors';

const { width: SCREEN_W } = Dimensions.get('window');
export const IMAGE_HEIGHT = 300;

interface RaffleImageCarouselProps {
    imageUrls: string[];
    placeholderEmoji?: string;
    placeholderColor?: string;
}

export const RaffleImageCarousel: React.FC<RaffleImageCarouselProps> = ({
    imageUrls,
    placeholderEmoji = '🎟️',
    placeholderColor = Colors.primaryLight,
}) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const scrollRef = useRef<ScrollView>(null);

    const onScroll = (e: any) => {
        const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_W);
        setActiveIndex(index);
    };

    if (!imageUrls.length) {
        return (
            <View style={[styles.placeholder, { backgroundColor: placeholderColor }]}>
                <Text style={styles.emoji}>{placeholderEmoji}</Text>
            </View>
        );
    }

    return (
        <View>
            <ScrollView
                ref={scrollRef}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={onScroll}
                scrollEventThrottle={16}
            >
                {imageUrls.map((uri, i) => (
                    <Image key={i} source={{ uri }} style={styles.image} resizeMode="cover" />
                ))}
            </ScrollView>

            {imageUrls.length > 1 && (
                <>
                    <View style={styles.dots}>
                        {imageUrls.map((_, i) => (
                            <View key={i} style={[styles.dot, i === activeIndex && styles.dotActive]} />
                        ))}
                    </View>
                    <View style={styles.counter}>
                        <Text style={styles.counterText}>{activeIndex + 1} / {imageUrls.length}</Text>
                    </View>
                </>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    image: { width: SCREEN_W, height: IMAGE_HEIGHT },
    placeholder: {
        width: SCREEN_W,
        height: IMAGE_HEIGHT,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emoji: { fontSize: 80 },
    dots: {
        position: 'absolute',
        bottom: 14,
        alignSelf: 'center',
        flexDirection: 'row',
        gap: 5,
    },
    dot: {
        width: 6, height: 6,
        borderRadius: Radius.full,
        backgroundColor: 'rgba(255,255,255,0.5)',
    },
    dotActive: {
        width: 18,
        backgroundColor: Colors.white,
    },
    counter: {
        position: 'absolute',
        top: 12, right: 12,
        backgroundColor: 'rgba(0,0,0,0.4)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: Radius.full,
    },
    counterText: {
        color: Colors.white,
        fontSize: 11,
        fontWeight: '600',
    },
});
