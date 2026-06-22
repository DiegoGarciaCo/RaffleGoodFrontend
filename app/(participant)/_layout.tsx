import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';
import { TabIcon } from '../../components/navigation/TabIcon';

export default function ParticipantLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: false,
                tabBarStyle: styles.tabBar,
                tabBarActiveTintColor: Colors.primary,
                tabBarInactiveTintColor: Colors.textTertiary,
            }}
        >
            {/* ── Visible tabs ── */}
            <Tabs.Screen
                name="home"
                options={{
                    tabBarIcon: (props) => (
                        <TabIcon {...props} icon="home-outline" iconFocused="home" dotColor={Colors.primary} />
                    ),
                }}
            />
            <Tabs.Screen
                name="explore"
                options={{
                    tabBarIcon: (props) => (
                        <TabIcon {...props} icon="search-outline" iconFocused="search" dotColor={Colors.primary} />
                    ),
                }}
            />
            <Tabs.Screen
                name="tickets"
                options={{
                    tabBarIcon: (props) => (
                        <TabIcon {...props} icon="ticket-outline" iconFocused="ticket" dotColor={Colors.primary} />
                    ),
                }}
            />
            <Tabs.Screen
                name="saved"
                options={{
                    tabBarIcon: (props) => (
                        <TabIcon {...props} icon="heart-outline" iconFocused="heart" dotColor={Colors.primary} />
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    tabBarIcon: (props) => (
                        <TabIcon {...props} icon="person-circle-outline" iconFocused="person-circle" dotColor={Colors.primary} />
                    ),
                }}
            />

            {/* ── Hidden nested screens ── */}
            {/* Add a Tabs.Screen with href: null for every file/folder
                that exists inside (participant)/ but is NOT a tab.
                Expo Router will show any unregistered file as a tab. */}
            <Tabs.Screen name="raffles/[id]" options={{ href: null }} />
            <Tabs.Screen name="nonprofits/[id]" options={{ href: null }} />
            <Tabs.Screen name="draw/[id]" options={{ href: null }} />
            <Tabs.Screen name="auth/login" options={{ href: null }} />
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
});
