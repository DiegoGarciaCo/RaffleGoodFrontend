import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import {
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
} from '@expo-google-fonts/dm-sans';
import { DMSerifDisplay_400Regular } from '@expo-google-fonts/dm-serif-display';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { View, ActivityIndicator } from 'react-native';
import { SessionProvider, useSession } from '@/components/SessionProvider';

SplashScreen.preventAutoHideAsync();

// Keeps unauthenticated users in (auth) and signed-in users in the app.
function AuthGate({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, isLoading } = useSession();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (isLoading) return;
        const inAuthGroup = segments[0] === '(auth)';

        if (!isAuthenticated && !inAuthGroup) {
            router.replace('/(auth)/login');
        } else if (isAuthenticated && inAuthGroup) {
            router.replace('/(participant)/home');
        }
    }, [isAuthenticated, isLoading, segments, router]);

    if (isLoading) {
        return (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator />
            </View>
        );
    }
    return <>{children}</>;
}

export default function RootLayout() {
    const [fontsLoaded, fontError] = useFonts({
        'DMSans-Regular': DMSans_400Regular,
        'DMSans-Medium': DMSans_500Medium,
        'DMSans-SemiBold': DMSans_600SemiBold,
        'DMSerifDisplay-Regular': DMSerifDisplay_400Regular,
    });

    useEffect(() => {
        if (fontError) console.error('[Fonts] Failed to load:', fontError);
        if (fontsLoaded || fontError) SplashScreen.hideAsync();
    }, [fontsLoaded, fontError]);

    if (!fontsLoaded && !fontError) return null;

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaProvider>
                <SessionProvider>
                    <AuthGate>
                        <Stack screenOptions={{ headerShown: false }}>
                            <Stack.Screen name="index" />
                            <Stack.Screen name="(auth)" />
                            <Stack.Screen name="(participant)" />
                            <Stack.Screen name="(nonprofit)" />
                            <Stack.Screen name="checkout" options={{ presentation: 'modal' }} />
                        </Stack>
                    </AuthGate>
                </SessionProvider>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}
