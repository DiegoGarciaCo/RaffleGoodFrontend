import React from 'react';
import { Redirect, Stack } from 'expo-router';
import { useSession } from '@/components/SessionProvider';
import { View, ActivityIndicator } from 'react-native';

// Layout for the (auth) group: login, signup, forgot-password.
// If the user is already signed in, bounce them into the app.
export default function AuthLayout() {
    const { isAuthenticated, isLoading } = useSession();

    if (isLoading) {
        return (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator />
            </View>
        );
    }

    if (isAuthenticated) {
        return <Redirect href="/(participant)/home" />;
    }

    return <Stack screenOptions={{ headerShown: false }} />;
}
