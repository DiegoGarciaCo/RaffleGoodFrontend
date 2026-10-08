import { useEffect } from 'react';
import { Stack } from 'expo-router';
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
import { StripeProvider } from '@stripe/stripe-react-native';
import { SessionProvider } from '@/components/SessionProvider';

SplashScreen.preventAutoHideAsync();

const STRIPE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? '';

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
        {/* StripeProvider makes PaymentSheet available app-wide. The
            publishable key is a public client key (EXPO_PUBLIC_*). */}
        <StripeProvider
          publishableKey={STRIPE_PUBLISHABLE_KEY}
          merchantIdentifier="merchant.com.anonymous.raffles" // for Apple Pay later; harmless now
        >
          {/*
            SessionProvider makes auth state available everywhere, but it
            NO LONGER forces login on app open. Guests browse freely.
            Login is enforced only:
              - at the (nonprofit) group   → app/(nonprofit)/_layout.tsx
              - at gated actions (checkout) → useRequireAuth()
          */}
          <SessionProvider>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="(participant)" />
              <Stack.Screen name="(nonprofit)" />
              <Stack.Screen name="checkout" options={{ presentation: 'modal' }} />
            </Stack>
          </SessionProvider>
        </StripeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
