import React, { useReducer, useState, useCallback } from 'react';
import {
    View, Text, TouchableOpacity,
    StyleSheet, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
    RaffleFormState, emptyRaffleForm,
    CreateRafflePayload, RaffleItemStatus,
} from '../lib/definitions/raffle/CreateRaffle';
import { categoryById } from '../utils/prizeCategories';
import { slugify } from '../utils/slugify';
import { WizardProgress } from '../components/create/WizardProgress';
import { WizardFooter } from '../components/create/WizardFooter';
import { Step1PrizeCategory } from '../components/create/Step1PrizeCategory';
import { Step2TicketsPricing } from '../components/create/Step2TicketsPricing';
import { Step3Draw } from '../components/create/Step3Draw';
import { Step4Review } from '../components/create/Step4Review';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';

const PURPLE = '#534AB7';
const TOTAL_STEPS = 4;

// ─── Reducer ──────────────────────────────────────────────────────────────────

type Action =
    | { type: 'patch'; patch: Partial<RaffleFormState> }
    | { type: 'reset' };

function reducer(state: RaffleFormState, action: Action): RaffleFormState {
    switch (action.type) {
        case 'patch': return { ...state, ...action.patch };
        case 'reset': return emptyRaffleForm;
        default: return state;
    }
}

// ─── Validation per step ───────────────────────────────────────────────────────

function validateStep(step: number, form: RaffleFormState): string | null {
    if (step === 1) {
        if (!form.title.trim()) return 'Please enter a raffle title.';
        if (!form.description.trim()) return 'Please add a description.';
        if (!form.category_id) return 'Please choose a prize category.';
        // required attributes
        const cat = categoryById(form.category_id);
        if (cat) {
            for (const f of cat.fields) {
                if (f.required && !form.attributes[f.key]?.trim()) {
                    return `Please fill in "${f.label}".`;
                }
            }
        }
    }
    if (step === 2) {
        const total = parseInt(form.max_tickets, 10) || 0;
        if (total <= 0) return 'Please set the number of tickets.';
        if (form.ticket_strategy !== 'free' && form.ticket_strategy !== 'pay_what_you_pull') {
            if ((parseFloat(form.ticket_price) || 0) <= 0) return 'Please set a ticket price.';
        }
        if (form.free_ticket_start_range > 0) {
            if (form.free_ticket_end_range < form.free_ticket_start_range) {
                return 'Free ticket range is invalid.';
            }
        }
    }
    if (step === 3) {
        const missing = form.draw.prize_tiers.some(t => !t.title.trim());
        if (missing) return 'Please fill in a prize for every rank.';
    }
    return null;
}

// ─── Build the API payload ─────────────────────────────────────────────────────

function buildPayload(form: RaffleFormState, status: RaffleItemStatus): CreateRafflePayload {
    return {
        category_id: form.category_id,
        category_path: form.category_path,
        title: form.title.trim(),
        slug: slugify(form.title),
        description: form.description.trim(),
        status,
        ticket_strategy: form.ticket_strategy,
        pulling_strategy: form.draw.draw_type,
        ticket_price: form.ticket_strategy === 'pay_what_you_pull' || form.ticket_strategy === 'free'
            ? '0.00'
            : (parseFloat(form.ticket_price) || 0).toFixed(2),
        free_tickets: form.free_tickets,
        free_ticket_start_range: form.free_ticket_start_range,
        free_ticket_end_range: form.free_ticket_end_range,
        max_tickets: parseInt(form.max_tickets, 10) || 0,
        attributes: {
            // prize details (dynamic by category) + draw config
            prize: form.attributes,
            draw: {
                draw_type: form.draw.draw_type,
                winner_count: form.draw.winner_count,
                prize_tiers: form.draw.prize_tiers,
            },
        },
        image_urls: form.image_urls,
        draw_at: null,   // set later when sold out
    };
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function CreateRaffleScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();

    const [form, dispatch] = useReducer(reducer, emptyRaffleForm);
    const [step, setStep] = useState(1);
    const [submitting, setSubmitting] = useState(false);

    const update = useCallback((patch: Partial<RaffleFormState>) => {
        dispatch({ type: 'patch', patch });
    }, []);

    const goBack = () => {
        if (step === 1) {
            // Confirm leaving
            Alert.alert(
                'Discard raffle?',
                'Your progress will be lost.',
                [
                    { text: 'Keep editing', style: 'cancel' },
                    { text: 'Discard', style: 'destructive', onPress: () => router.back() },
                ],
            );
        } else {
            setStep(s => s - 1);
        }
    };

    const goNext = () => {
        const error = validateStep(step, form);
        if (error) {
            Alert.alert('Almost there', error);
            return;
        }
        if (step < TOTAL_STEPS) setStep(s => s + 1);
    };

    const submit = async (status: RaffleItemStatus) => {
        // Validate all steps before publishing
        for (let s = 1; s <= 3; s++) {
            const error = validateStep(s, form);
            if (error) {
                Alert.alert('Almost there', error);
                setStep(s);
                return;
            }
        }
        setSubmitting(true);
        const payload = buildPayload(form, status);
        try {
            // TODO: POST /raffles  with payload
            console.log('Creating raffle:', JSON.stringify(payload, null, 2));
            await new Promise(r => setTimeout(r, 600));
            router.replace('/(nonprofit)/raffles' as any);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.screen}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            {/* Progress header */}
            <View style={{ paddingTop: insets.top }}>
                <WizardProgress
                    step={step}
                    totalSteps={TOTAL_STEPS}
                    onBack={goBack}
                    isFirstStep={step === 1}
                />
            </View>

            {/* Step content */}
            <View style={styles.content}>
                {step === 1 && <Step1PrizeCategory form={form} update={update} />}
                {step === 2 && <Step2TicketsPricing form={form} update={update} />}
                {step === 3 && <Step3Draw form={form} update={update} />}
                {step === 4 && <Step4Review form={form} onEditStep={setStep} />}
            </View>

            {/* Footer */}
            {step < TOTAL_STEPS ? (
                <View style={{ paddingBottom: insets.bottom }}>
                    <WizardFooter
                        onBack={goBack}
                        onNext={goNext}
                        showBack={step > 1}
                        nextLabel="Continue"
                    />
                </View>
            ) : (
                <View style={[styles.publishFooter, { paddingBottom: insets.bottom + Spacing.md }]}>
                    <TouchableOpacity
                        style={styles.publishBtn}
                        onPress={() => submit('active')}
                        activeOpacity={0.85}
                        disabled={submitting}
                    >
                        <Text style={styles.publishText}>
                            {submitting ? 'Publishing…' : 'Publish raffle'}
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.draftBtn}
                        onPress={() => submit('draft')}
                        activeOpacity={0.7}
                        disabled={submitting}
                    >
                        <Text style={styles.draftText}>Save as draft</Text>
                    </TouchableOpacity>
                </View>
            )}
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.background },
    content: { flex: 1 },

    publishFooter: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.md,
        borderTopWidth: 0.5,
        borderTopColor: Colors.border,
        backgroundColor: Colors.surface,
        gap: Spacing.sm,
    },
    publishBtn: {
        backgroundColor: PURPLE,
        paddingVertical: Spacing.md,
        borderRadius: Radius.lg,
        alignItems: 'center',
    },
    publishText: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: '#fff',
    },
    draftBtn: {
        paddingVertical: Spacing.sm,
        alignItems: 'center',
    },
    draftText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textSecondary,
    },
});
