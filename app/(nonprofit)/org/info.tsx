import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import { OrgAvatar } from '../../../components/org/OrgAvatar';
import { getMyOrg, updateOrgProfile, nullStr } from '../../../lib/data';
import { uploadImageAsync } from '../../../lib/data/uploads';
import { Colors, Spacing, Radius, Typography } from '../../../theme/colors';
import { verifyNonprofit } from '@/lib/data/org_data';

const PURPLE = '#534AB7';
const PURPLE_BG = '#EEEDFE';
const PURPLE_DARK = '#3C3489';

export default function OrgInfoScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // Editable fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [catInput, setCatInput] = useState('');

  // Verification
  const [isVerified, setIsVerified] = useState(false);
  const [feeExempt, setFeeExempt] = useState(false); // church → no platform fee
  const [ein, setEin] = useState('');
  const [verifying, setVerifying] = useState(false);

  const load = useCallback(async () => {
    try {
      const res: any = await getMyOrg();
      const pr: any = res.profile ?? res;
      setName(pr.name ?? '');
      setDescription(nullStr(pr.description) ?? '');
      setLogoUrl(nullStr(pr.image) ?? null);
      setCategories(Array.isArray(pr.categories) ? pr.categories : []);
      setIsVerified(!!(res.is_verified ?? pr.is_verified ?? false));
      // hasToPay=false means fee-exempt (church). Default to not-exempt.
      setFeeExempt(pr.has_to_pay === false || pr.hasToPay === false);
      setEin(nullStr(pr.ein) ?? '');
    } catch {
      Alert.alert('Could not load', 'Failed to load your organization. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const pickLogo = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow photo access to set a logo.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: false,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });
    if (res.canceled) return;

    const asset = res.assets[0];
    setUploadingLogo(true);
    try {
      const url = await uploadImageAsync(asset.uri, 'org-logo', asset.mimeType);
      setLogoUrl(url);
    } catch {
      Alert.alert('Upload failed', 'The logo could not be uploaded. Please try again.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const addCategory = () => {
    const v = catInput.trim();
    if (!v) return;
    if (!categories.some(c => c.toLowerCase() === v.toLowerCase())) {
      setCategories([...categories, v]);
    }
    setCatInput('');
  };

  const removeCategory = (c: string) => {
    setCategories(categories.filter(x => x !== c));
  };

  const onVerify = async () => {
    const digits = ein.replace(/\D/g, '');
    if (digits.length !== 9) {
      Alert.alert('Invalid EIN', 'Enter your 9-digit IRS EIN (e.g. 12-3456789).');
      return;
    }
    setVerifying(true);
    try {
      const res = await verifyNonprofit(digits);
      setIsVerified(res.is_verified);
      setFeeExempt(!res.has_to_pay);
      Alert.alert(
        'Verified',
        res.is_church
          ? `${res.organization_name} is a recognized church — you won't be charged a platform fee.`
          : `${res.organization_name} is verified as a 501(c)(${res.subsection || '3'}).`,
      );
    } catch (e: any) {
      const msg = e?.status === 404
        ? "We couldn't find a tax-exempt organization with that EIN. New nonprofits can take a few months to appear in IRS records — you can try again later."
        : 'Verification failed. Please check the EIN and try again.';
      Alert.alert('Not verified', msg);
    } finally {
      setVerifying(false);
    }
  };

  const onSave = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter your organization name.');
      return;
    }
    setSaving(true);
    try {
      await updateOrgProfile({
        name: name.trim(),
        description: description.trim(),
        image: logoUrl ?? '',
        categories,
      });
      router.back();
    } catch {
      Alert.alert('Could not save', 'Something went wrong saving your changes. Please try again.');
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={PURPLE} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
        <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Organization info</Text>
        <TouchableOpacity onPress={onSave} disabled={saving} hitSlop={8}>
          {saving
            ? <ActivityIndicator color={PURPLE} />
            : <Text style={styles.saveLink}>Save</Text>}
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo */}
        <View style={styles.logoSection}>
          <OrgAvatar name={name || '?'} logoUrl={logoUrl} size={96} />
          <TouchableOpacity
            style={styles.changeLogoBtn}
            onPress={pickLogo}
            activeOpacity={0.8}
            disabled={uploadingLogo}
          >
            {uploadingLogo ? (
              <>
                <ActivityIndicator size="small" color={PURPLE} />
                <Text style={styles.changeLogoText}>Uploading…</Text>
              </>
            ) : (
              <>
                <Ionicons name="camera-outline" size={16} color={PURPLE} />
                <Text style={styles.changeLogoText}>
                  {logoUrl ? 'Change logo' : 'Add a logo'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Verification */}
        <View style={styles.field}>
          <Text style={styles.label}>Nonprofit verification</Text>
          {isVerified ? (
            <View style={styles.verifiedCard}>
              <Ionicons name="checkmark-circle" size={20} color="#085041" />
              <View style={{ flex: 1 }}>
                <Text style={styles.verifiedTitle}>Verified 501(c)(3)</Text>
                <Text style={styles.verifiedSub}>
                  {feeExempt
                    ? 'Recognized church — no platform fee on funds you raise.'
                    : 'A platform service fee applies to funds you raise.'}
                </Text>
              </View>
            </View>
          ) : (
            <>
              <Text style={styles.hint}>
                Verify your EIN with the IRS to earn a verified badge. Churches are exempt from platform fees.
              </Text>
              <View style={styles.addRow}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  value={ein}
                  onChangeText={setEin}
                  placeholder="EIN (e.g. 12-3456789)"
                  placeholderTextColor={Colors.textTertiary}
                  keyboardType="numbers-and-punctuation"
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  style={[styles.verifyBtn, verifying && styles.verifyBtnDisabled]}
                  onPress={onVerify}
                  disabled={verifying}
                  activeOpacity={0.85}
                >
                  {verifying
                    ? <ActivityIndicator size="small" color="#fff" />
                    : <Text style={styles.verifyBtnText}>Verify</Text>}
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>

        {/* Name */}
        <View style={styles.field}>
          <Text style={styles.label}>Organization name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Hope Community Foundation"
            placeholderTextColor={Colors.textTertiary}
          />
        </View>

        {/* Bio */}
        <View style={styles.field}>
          <Text style={styles.label}>Bio</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Tell supporters about your mission and the impact you make…"
            placeholderTextColor={Colors.textTertiary}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Categories */}
        <View style={styles.field}>
          <Text style={styles.label}>Categories</Text>
          <Text style={styles.hint}>Causes your organization supports — helps people find you.</Text>

          {categories.length > 0 && (
            <View style={styles.chips}>
              {categories.map(c => (
                <View key={c} style={styles.chip}>
                  <Text style={styles.chipText}>{c}</Text>
                  <TouchableOpacity onPress={() => removeCategory(c)} hitSlop={6}>
                    <Ionicons name="close" size={14} color={PURPLE_DARK} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          <View style={styles.addRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              value={catInput}
              onChangeText={setCatInput}
              placeholder="Add a category"
              placeholderTextColor={Colors.textTertiary}
              onSubmitEditing={addCategory}
              returnKeyType="done"
            />
            <TouchableOpacity
              style={[styles.addBtn, !catInput.trim() && styles.addBtnDisabled]}
              onPress={addCategory}
              disabled={!catInput.trim()}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Save (footer) */}
        <TouchableOpacity
          style={styles.saveBtn}
          onPress={onSave}
          activeOpacity={0.85}
          disabled={saving}
        >
          <Text style={styles.saveBtnText}>{saving ? 'Saving…' : 'Save changes'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  headerBtn: { width: 32, alignItems: 'flex-start' },
  headerTitle: {
    fontSize: Typography.size.base,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: Colors.textPrimary,
  },
  saveLink: {
    fontSize: Typography.size.base,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: PURPLE,
    minWidth: 32,
    textAlign: 'right',
  },

  body: { padding: Spacing.xl, gap: Spacing.xl },

  logoSection: { alignItems: 'center', gap: Spacing.md },
  changeLogoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: PURPLE_BG,
  },
  changeLogoText: {
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: PURPLE_DARK,
  },

  field: { gap: Spacing.sm },
  label: {
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: Colors.textPrimary,
  },
  hint: {
    fontSize: Typography.size.xs,
    fontFamily: Typography.fontFamily.sans,
    color: Colors.textTertiary,
    marginTop: -2,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 0.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: Typography.size.base,
    fontFamily: Typography.fontFamily.sans,
    color: Colors.textPrimary,
  },
  textarea: { minHeight: 110 },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: Spacing.md,
    paddingRight: Spacing.sm,
    paddingVertical: 7,
    borderRadius: Radius.full,
    backgroundColor: PURPLE_BG,
    borderWidth: 0.5,
    borderColor: '#CECBF6',
  },
  chipText: {
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.sansMedium,
    color: PURPLE_DARK,
  },

  verifiedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: '#E6F7F0',
    borderWidth: 0.5,
    borderColor: '#9FE1CB',
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  verifiedTitle: {
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: '#085041',
  },
  verifiedSub: {
    fontSize: Typography.size.xs,
    fontFamily: Typography.fontFamily.sans,
    color: '#0A6B57',
    marginTop: 1,
  },
  verifyBtn: {
    paddingHorizontal: Spacing.lg,
    height: 46,
    borderRadius: Radius.md,
    backgroundColor: PURPLE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifyBtnDisabled: { opacity: 0.6 },
  verifyBtnText: {
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: '#fff',
  },

  addRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  addBtn: {
    width: 46,
    height: 46,
    borderRadius: Radius.md,
    backgroundColor: PURPLE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnDisabled: { backgroundColor: Colors.borderMuted },

  saveBtn: {
    backgroundColor: PURPLE,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  saveBtnText: {
    fontSize: Typography.size.base,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: '#fff',
  },
});
