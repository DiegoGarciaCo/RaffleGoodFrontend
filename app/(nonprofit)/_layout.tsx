import { Tabs } from 'expo-router';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '../../theme/colors';
import { TabIcon } from '../../components/navigation/TabIcon';

const NP_PURPLE = '#534AB7';

function CreateFAB() {
    const router = useRouter();
    return (
        <TouchableOpacity
            style={styles.fabWrap}
            onPress={() => router.push('/(nonprofit)/create' as any)}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Create new raffle"
        >
            <View style={styles.fab}>
                <Ionicons name="add" size={26} color={Colors.white} />
            </View>
        </TouchableOpacity>
    );
}

export default function NonprofitLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: false,
                tabBarStyle: styles.tabBar,
                tabBarActiveTintColor: NP_PURPLE,
                tabBarInactiveTintColor: Colors.textTertiary,
            }}
        >
            {/* ── Visible tabs ── */}
            <Tabs.Screen
                name="dashboard"
                options={{
                    tabBarIcon: (props) => (
                        <TabIcon {...props} icon="grid-outline" iconFocused="grid" dotColor={NP_PURPLE} />
                    ),
                }}
            />
            <Tabs.Screen
                name="raffles"
                options={{
                    tabBarIcon: (props) => (
                        <TabIcon {...props} icon="ticket-outline" iconFocused="ticket" dotColor={NP_PURPLE} />
                    ),
                }}
            />

            {/* Center FAB */}
            <Tabs.Screen
                name="create"
                options={{ tabBarButton: () => <CreateFAB /> }}
            />

            <Tabs.Screen
                name="analytics"
                options={{
                    tabBarIcon: (props) => (
                        <TabIcon {...props} icon="bar-chart-outline" iconFocused="bar-chart" dotColor={NP_PURPLE} />
                    ),
                }}
            />
            <Tabs.Screen
                name="org"
                options={{
                    tabBarIcon: (props) => (
                        <TabIcon {...props} icon="business-outline" iconFocused="business" dotColor={NP_PURPLE} />
                    ),
                }}
            />

            {/* ── Hidden nested screens ── */}
            <Tabs.Screen name="raffles/[id]" options={{ href: null }} />
            <Tabs.Screen name="draw-config" options={{ href: null }} />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    tabBar: {
        height: 64,
        backgroundColor: Colors.surface,
        borderTopWidth: 0.5,
        borderTopColor: Colors.border,
        paddingTop: 8,
        paddingBottom: 10,
        elevation: 0,
        shadowOpacity: 0,
    },
    fabWrap: {
        alignItems: 'center',
        justifyContent: 'flex-start',
        width: 60,
        marginTop: -16,
    },
    fab: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: Colors.surface,
    },
});
