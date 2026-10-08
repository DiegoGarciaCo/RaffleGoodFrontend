import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { router, Link, useLocalSearchParams } from 'expo-router';
import { authClient } from '@/lib/auth-client';
import { useSession } from '@/components/SessionProvider';
import { getMyOrg, ApiError } from '@/lib/data';
import { getLastMode } from '@/lib/ModePreference';

const TEAL = '#1D9E75';

export default function LoginScreen() {
  const { refresh } = useSession();
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = email.trim().length > 0 && password.length > 0 && !submitting;

  async function goAfterAuth() {
    // Coming from a gated action (e.g. checkout) → resume it, ignore mode.
    if (redirect) {
      router.replace(String(redirect) as any);
      return;
    }

    // Is this user a member of a nonprofit? (403 = not a member.)
    let isMember = false;
    try {
      await getMyOrg();
      isMember = true;
    } catch (e) {
      if (!(e instanceof ApiError)) {
        // network/other — treat as participant, don't block login
      }
      isMember = false;
    }

    if (!isMember) {
      router.replace('/(participant)/home');
      return;
    }

    // Member: honor their remembered side, else ask.
    const last = await getLastMode();
    if (last === 'org') {
      router.replace('/(nonprofit)/dashboard');
    } else if (last === 'participant') {
      router.replace('/(participant)/home');
    } else {
      router.replace('/ChooseMode');
    }
  }

  async function handleLogin() {
    if (!canSubmit) return;
    setError(null);
    setSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });
      if (error) {
        setError(error.message ?? 'Could not sign in. Check your details.');
        return;
      }
      await refresh();
      await goAfterAuth();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const signupHref = redirect
    ? `/(auth)/signup?redirect=${encodeURIComponent(String(redirect))}`
    : '/(auth)/signup';

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>
            {redirect ? 'Sign in to finish your purchase.' : 'Sign in to give and to play.'}
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            inputMode="email"
            returnKeyType="next"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="********"
            placeholderTextColor="#9CA3AF"
            secureTextEntry
            autoComplete="current-password"
            returnKeyType="go"
            onSubmitEditing={handleLogin}
          />

          <Link href="/(auth)/forgot-password" style={styles.forgot}>
            Forgot password?
          </Link>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable
            style={[styles.button, !canSubmit && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={!canSubmit}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Sign in</Text>
            )}
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>New here? </Text>
          <Link href={signupHref as any} style={styles.footerLink}>
            Create an account
          </Link>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1, justifyContent: 'center', padding: 24, gap: 32 },
  header: { gap: 8 },
  title: { fontSize: 28, fontWeight: '700', color: '#111827' },
  subtitle: { fontSize: 15, color: '#6B7280' },
  form: { gap: 8 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
  },
  forgot: { color: TEAL, fontSize: 13, fontWeight: '600', alignSelf: 'flex-end', marginTop: 10 },
  error: { color: '#DC2626', fontSize: 14, marginTop: 8 },
  button: {
    backgroundColor: TEAL,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'center' },
  footerText: { color: '#6B7280', fontSize: 14 },
  footerLink: { color: TEAL, fontSize: 14, fontWeight: '700' },
});
