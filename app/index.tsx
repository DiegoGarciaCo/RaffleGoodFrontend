import { Redirect } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useUserRole } from '../lib/auth/useUserRole';
import { Colors } from '../theme/colors';

export default function Index() {
    const { role, loading } = useUserRole();

    if (loading) {
        return (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background }}>
                <ActivityIndicator color={Colors.primary} />
            </View>
        );
    }

    if (!role) {
        return <Redirect href="/auth/login" />;
    }

    if (role === 'nonprofit') {
        return <Redirect href="/(nonprofit)/dashboard" />;
    }

    return <Redirect href="/(participant)/home" />;
}
