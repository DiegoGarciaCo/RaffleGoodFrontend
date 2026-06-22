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
import { router, Link } from 'expo-router';
import { authClient } from '@/lib/auth-client';
import { useSession } from '@/components/SessionProvider';

const TEAL = '#1D9E75';

export default function SignupScreen() {
    const { refresh } = useSession();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [verifyState, setVerifyState] = useState(false);

    const canSubmit =
        name.trim().length > 0 &&
        email.trim().length > 0 &&
        password.length >= 8 &&
        !submitting;

    async function handleSignup() {
        if (!canSubmit) return;
        setError(null);
        setSubmitting(true);
        try {
            const { error } = await authClient.signUp.email({
                name: name.trim(),
                email: email.trim(),
                password,
            });
            if (error) {
                setError(error.message ?? 'Could not create your account.');
                return;
            }
            // Your better-auth config requires email verification before sign-in,
            // so show the "check your email" state rather than routing into the app.
            setVerifyState(true);
        } catch {
            setError('Something went wrong. Please try again.');
        } finally {
            setSubmitting(false);
        }
    }

    if (verifyState) {
        return (
            <View style={[styles.container, styles.center]}>
                <Text style={styles.title}>Check your email</Text>
                <Text style={styles.subtitle}>
                    We sent a verification link to {email.trim()}. Tap it to activate your account, then come
                    back and sign in.
                </Text>
                <Pressable style={styles.button} onPress={() => router.replace('/(auth)/login')}>
                    <Text style={styles.buttonText}>Back to sign in</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>Create your account</Text>
                    <Text style={styles.subtitle}>Join a community of cheerful givers.</Text>
                </View>

                <View style={styles.form}>
                    <Text style={styles.label}>Name</Text>
                    <TextInput
                        style={styles.input}
                        value={name}
                        onChangeText={setName}
                        placeholder="Your name"
                        placeholderTextColor="#9CA3AF"
                        autoCapitalize="words"
                        autoComplete="name"
                        returnKeyType="next"
                    />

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
                        placeholder="At least 8 characters"
                        placeholderTextColor="#9CA3AF"
                        secureTextEntry
                        autoComplete="new-password"
                        returnKeyType="go"
                        onSubmitEditing={handleSignup}
                    />
                    {password.length > 0 && password.length < 8 ? (
                        <Text style={styles.hint}>Password must be at least 8 characters.</Text>
                    ) : null}

                    {error ? <Text style={styles.error}>{error}</Text> : null}

                    <Pressable
                        style={[styles.button, !canSubmit && styles.buttonDisabled]}
                        onPress={handleSignup}
                        disabled={!canSubmit}
                    >
                        {submitting ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.buttonText}>Create account</Text>
                        )}
                    </Pressable>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>Already have an account? </Text>
                    <Link href="/(auth)/login" style={styles.footerLink}>
                        Sign in
                    </Link>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1, backgroundColor: '#fff' },
    container: { flex: 1, justifyContent: 'center', padding: 24, gap: 28 },
    center: { alignItems: 'center', gap: 16 },
    header: { gap: 8 },
    title: { fontSize: 28, fontWeight: '700', color: '#111827', textAlign: 'center' },
    subtitle: { fontSize: 15, color: '#6B7280', textAlign: 'center' },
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
    hint: { color: '#9CA3AF', fontSize: 12, marginTop: 4 },
    error: { color: '#DC2626', fontSize: 14, marginTop: 8 },
    button: {
        backgroundColor: TEAL,
        borderRadius: 12,
        paddingVertical: 15,
        alignItems: 'center',
        marginTop: 16,
        paddingHorizontal: 32,
    },
    buttonDisabled: { opacity: 0.5 },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    footer: { flexDirection: 'row', justifyContent: 'center' },
    footerText: { color: '#6B7280', fontSize: 14 },
    footerLink: { color: TEAL, fontSize: 14, fontWeight: '700' },
});
