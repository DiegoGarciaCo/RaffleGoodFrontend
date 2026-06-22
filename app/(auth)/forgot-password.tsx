import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { authClient } from '@/lib/auth-client';

const TEAL = '#1D9E75';

export default function ForgotPasswordScreen() {
    const [email, setEmail] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit() {
        if (!email.trim() || submitting) return;
        setError(null);
        setSubmitting(true);
        try {
            const { error } = await authClient.requestPasswordReset({
                email: email.trim(),
                redirectTo: 'raffles://reset-password',
            });
            if (error) {
                setError(error.message ?? 'Could not send reset link.');
                return;
            }
            setSent(true);
        } catch {
            setError('Something went wrong. Please try again.');
        } finally {
            setSubmitting(false);
        }
    }

    if (sent) {
        return (
            <View style={[styles.container, styles.center]}>
                <Text style={styles.title}>Check your email</Text>
                <Text style={styles.subtitle}>
                    If an account exists for {email.trim()}, we sent a link to reset your password.
                </Text>
                <Pressable style={styles.button} onPress={() => router.replace('/(auth)/login')}>
                    <Text style={styles.buttonText}>Back to sign in</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Reset your password</Text>
            <Text style={styles.subtitle}>
                Enter your email and we'll send you a link to set a new password.
            </Text>

            <Text style={styles.label}>Email</Text>
            <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor="#9CA3AF"
                autoCapitalize="none"
                keyboardType="email-address"
                inputMode="email"
                returnKeyType="go"
                onSubmitEditing={handleSubmit}
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable
                style={[styles.button, (!email.trim() || submitting) && styles.buttonDisabled]}
                onPress={handleSubmit}
                disabled={!email.trim() || submitting}
            >
                {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Send reset link</Text>}
            </Pressable>

            <Pressable onPress={() => router.back()}>
                <Text style={styles.back}>Cancel</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', padding: 24, gap: 12, backgroundColor: '#fff' },
    center: { alignItems: 'center', gap: 16 },
    title: { fontSize: 26, fontWeight: '700', color: '#111827' },
    subtitle: { fontSize: 15, color: '#6B7280', marginBottom: 8 },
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
    error: { color: '#DC2626', fontSize: 14 },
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
    back: { color: '#6B7280', fontSize: 14, textAlign: 'center', marginTop: 16 },
});
