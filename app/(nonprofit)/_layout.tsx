import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';
import { TabIcon } from '../../components/navigation/TabIcon';
import { OrgGate } from '../../components/OrgGate';

// Nonprofit brand accent (purple), distinct from the participant teal.
const PURPLE = '#534AB7';

export default function NonprofitLayout() {
  return (
    <OrgGate>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
          tabBarStyle: styles.tabBar,
          tabBarActiveTintColor: PURPLE,
          tabBarInactiveTintColor: '#9CA3AF',
        }}
      >
        {/* ── Visible tabs ── */}
        <Tabs.Screen
          name="dashboard"
          options={{
            tabBarIcon: (props) => (
              <TabIcon {...props} icon="grid-outline" iconFocused="grid" dotColor={PURPLE} />
            ),
          }}
        />
        <Tabs.Screen
          name="raffles"
          options={{
            tabBarIcon: (props) => (
              <TabIcon {...props} icon="ticket-outline" iconFocused="ticket" dotColor={PURPLE} />
            ),
          }}
        />
        <Tabs.Screen
          name="analytics"
          options={{
            tabBarIcon: (props) => (
              <TabIcon {...props} icon="bar-chart-outline" iconFocused="bar-chart" dotColor={PURPLE} />
            ),
          }}
        />
        <Tabs.Screen
          name="org"
          options={{
            tabBarIcon: (props) => (
              <TabIcon {...props} icon="business-outline" iconFocused="business" dotColor={PURPLE} />
            ),
          }}
        />

        {/* ── Hidden nested screens (not tabs) ── */}
        <Tabs.Screen name="create" options={{ href: null }} />
        <Tabs.Screen name="draw-config" options={{ href: null }} />
        <Tabs.Screen name="raffles/[id]" options={{ href: null }} />
      </Tabs>
    </OrgGate>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 64,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 0.5,
    borderTopColor: '#E5E7EB',
    paddingTop: 8,
    paddingBottom: 10,
    elevation: 0,
    shadowOpacity: 0,
  },
});
