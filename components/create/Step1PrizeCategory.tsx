import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, StyleSheet, Image, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { RaffleFormState } from '../../lib/definitions/raffle/CreateRaffle';
import { PRIZE_CATEGORIES, categoryById } from '../../utils/prizeCategories';
import { uploadImagesAsync } from '../../lib/data/uploads';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

const PURPLE = '#534AB7';
const PURPLE_BG = '#EEEDFE';
const PURPLE_DARK = '#3C3489';
const MAX_PHOTOS = 6;

interface Step1Props {
  form: RaffleFormState;
  update: (patch: Partial<RaffleFormState>) => void;
}

export const Step1PrizeCategory: React.FC<Step1Props> = ({ form, update }) => {
  const category = categoryById(form.category_id);
  const [uploading, setUploading] = useState(false);

  const selectCategory = (id: string, path: string) => {
    // reset attributes when category changes
    update({ category_id: id, category_path: path, attributes: {} });
  };

  const setAttribute = (key: string, value: string) => {
    update({ attributes: { ...form.attributes, [key]: value } });
  };

  const remaining = MAX_PHOTOS - form.image_urls.length;

  const pickPhotos = async () => {
    if (remaining <= 0) {
      Alert.alert('Photo limit', `You can add up to ${MAX_PHOTOS} photos.`);
      return;
    }
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow photo access to add prize photos.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 0.8,
    });
    if (res.canceled) return;

    setUploading(true);
    try {
      const urls = await uploadImagesAsync(
        res.assets.map(a => ({ uri: a.uri, mimeType: a.mimeType })),
        'raffle',
      );
      update({ image_urls: [...form.image_urls, ...urls] });
    } catch {
      Alert.alert('Upload failed', 'One or more photos could not be uploaded. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (url: string) => {
    update({ image_urls: form.image_urls.filter(u => u !== url) });
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.body}
      keyboardShouldPersistTaps="handled"
    >
      {/* Title */}
      <View style={styles.field}>
        <Text style={styles.label}>Raffle title</Text>
        <TextInput
          style={styles.input}
          value={form.title}
          onChangeText={t => update({ title: t })}
          placeholder="e.g. Win a PlayStation 5"
          placeholderTextColor={Colors.textTertiary}
        />
      </View>

      {/* Description */}
      <View style={styles.field}>
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textarea]}
          value={form.description}
          onChangeText={t => update({ description: t })}
          placeholder="Tell supporters about the prize and the cause it benefits…"
          placeholderTextColor={Colors.textTertiary}
          multiline
          textAlignVertical="top"
        />
      </View>

      {/* Prize category */}
      <View style={styles.field}>
        <Text style={styles.label}>Prize category</Text>
        <Text style={styles.hint}>What's being won? This sets the detail fields below.</Text>
        <View style={styles.cats}>
          {PRIZE_CATEGORIES.map(cat => {
            const active = cat.id === form.category_id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.cat, active && styles.catActive]}
                onPress={() => selectCategory(cat.id, cat.path)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={cat.icon as any}
                  size={14}
                  color={active ? PURPLE_DARK : Colors.textSecondary}
                />
                <Text style={[styles.catText, active && styles.catTextActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Dynamic attributes */}
      {category && (
        <View style={styles.attrCard}>
          <View style={styles.attrHead}>
            <Ionicons name={category.icon as any} size={15} color={PURPLE} />
            <Text style={styles.attrHeadText}>{category.label} details</Text>
          </View>
          <View style={styles.attrGrid}>
            {category.fields.map(field => (
              <View key={field.key} style={styles.attrField}>
                <Text style={styles.attrLabel}>
                  {field.label}
                  {field.required && <Text style={styles.req}> *</Text>}
                </Text>
                {field.type === 'select' ? (
                  <View style={styles.optionRow}>
                    {field.options!.map(opt => {
                      const selected = form.attributes[field.key] === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.optionChip, selected && styles.optionChipActive]}
                          onPress={() => setAttribute(field.key, opt)}
                          activeOpacity={0.8}
                        >
                          <Text style={[styles.optionText, selected && styles.optionTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ) : (
                  <TextInput
                    style={styles.attrInput}
                    value={form.attributes[field.key] ?? ''}
                    onChangeText={t => setAttribute(field.key, t)}
                    placeholder={field.placeholder}
                    placeholderTextColor={Colors.textTertiary}
                    keyboardType={field.type === 'number' ? 'numeric' : 'default'}
                  />
                )}
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Photos */}
      <View style={styles.field}>
        <Text style={styles.label}>Photos of the prize</Text>

        {form.image_urls.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.thumbRow}
          >
            {form.image_urls.map(url => (
              <View key={url} style={styles.thumbWrap}>
                <Image source={{ uri: url }} style={styles.thumb} />
                <TouchableOpacity
                  style={styles.thumbRemove}
                  onPress={() => removePhoto(url)}
                  hitSlop={8}
                >
                  <Ionicons name="close" size={13} color="#fff" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        )}

        <TouchableOpacity
          style={styles.upload}
          activeOpacity={0.8}
          onPress={pickPhotos}
          disabled={uploading}
        >
          {uploading ? (
            <>
              <ActivityIndicator color={PURPLE} />
              <Text style={styles.uploadText}>Uploading…</Text>
            </>
          ) : (
            <>
              <Ionicons name="image-outline" size={24} color={Colors.textTertiary} />
              <Text style={styles.uploadText}>
                {form.image_urls.length ? 'Add more photos' : 'Add photos'}
              </Text>
              <Text style={styles.uploadHint}>
                {remaining > 0
                  ? 'Clear photos help raffles sell faster'
                  : `Maximum ${MAX_PHOTOS} photos`}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  body: { padding: Spacing.xl, gap: Spacing.xl, paddingBottom: 40 },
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
  textarea: { minHeight: 90 },

  cats: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  cat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 0.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  catActive: { backgroundColor: PURPLE_BG, borderColor: PURPLE },
  catText: {
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.sansMedium,
    color: Colors.textSecondary,
  },
  catTextActive: { color: PURPLE_DARK, fontFamily: Typography.fontFamily.sansSemiBold },

  attrCard: {
    backgroundColor: PURPLE_BG,
    borderWidth: 0.5,
    borderColor: '#CECBF6',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  attrHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  attrHeadText: {
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: PURPLE_DARK,
  },
  attrGrid: { gap: Spacing.md },
  attrField: { gap: 5 },
  attrLabel: {
    fontSize: Typography.size.xs,
    fontFamily: Typography.fontFamily.sansMedium,
    color: PURPLE_DARK,
  },
  req: { color: Colors.danger },
  attrInput: {
    backgroundColor: Colors.surface,
    borderWidth: 0.5,
    borderColor: '#CECBF6',
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.sans,
    color: Colors.textPrimary,
  },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  optionChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 0.5,
    borderColor: '#CECBF6',
    backgroundColor: Colors.surface,
  },
  optionChipActive: { backgroundColor: PURPLE, borderColor: PURPLE },
  optionText: {
    fontSize: Typography.size.xs,
    fontFamily: Typography.fontFamily.sansMedium,
    color: Colors.textSecondary,
  },
  optionTextActive: { color: '#fff' },

  // Photo thumbnails
  thumbRow: { gap: Spacing.sm, paddingVertical: 2 },
  thumbWrap: { position: 'relative' },
  thumb: {
    width: 84,
    height: 84,
    borderRadius: Radius.md,
    backgroundColor: Colors.borderMuted,
  },
  thumbRemove: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#fff',
  },

  upload: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    borderRadius: Radius.lg,
    paddingVertical: Spacing.xl,
    alignItems: 'center',
    gap: 4,
  },
  uploadText: {
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: Colors.textSecondary,
  },
  uploadHint: {
    fontSize: Typography.size.xs,
    fontFamily: Typography.fontFamily.sans,
    color: Colors.textTertiary,
  },
});
