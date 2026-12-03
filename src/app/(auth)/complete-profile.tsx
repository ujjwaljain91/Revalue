import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { AppHeader, MobileShell } from '@/components/Layout';
import { AppTextInput } from '@/components/Inputs';
import { PrimaryButton } from '@/components/Buttons';
import { UserAvatar } from '@/components/Badges';
import { Colors, FontFamily, Radius, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

export default function CompleteProfileScreen() {
  const user = useCurrentUser();
  const allCategories = useAppStore((s) => s.categories);
  const categories = useMemo(
    () => allCategories.filter((c) => c.isActive),
    [allCategories]
  );
  const updateProfile = useAppStore((s) => s.updateProfile);

  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatarUrl ?? null);
  const [bio, setBio] = useState(user?.bio ?? '');
  const [campus, setCampus] = useState(user?.campus ?? '');
  const [selectedCats, setSelectedCats] = useState<string[]>(
    user?.preferredCategories ?? []
  );

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsEditing: true,
    });
    if (!res.canceled && res.assets[0]) {
      setAvatarUrl(res.assets[0].uri);
    }
  };

  const toggleCat = (id: string) => {
    setSelectedCats((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSave = () => {
    updateProfile({
      avatarUrl,
      bio,
      campus,
      preferredCategories: selectedCats,
    });
    router.replace('/(tabs)/home');
  };

  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader
        title="Complete Profile"
        rightAction={
          <Pressable onPress={() => router.replace('/(tabs)/home')}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.avatarSection}>
          <UserAvatar
            uri={avatarUrl}
            name={user?.fullName ?? 'Student'}
            size={84}
          />
          <PrimaryButton
            title="Upload profile photo"
            variant="outline"
            size="sm"
            onPress={pickPhoto}
          />
        </View>

        <AppTextInput
          label="Hostel / Campus area (optional)"
          placeholder="e.g. Hostel Block C, Room 204"
          value={campus}
          onChangeText={setCampus}
        />

        <AppTextInput
          label="Short bio (optional)"
          placeholder="Tell campus peers what you study or like to share..."
          multiline
          value={bio}
          onChangeText={setBio}
        />

        <Text style={styles.label}>Preferred product categories</Text>
        <View style={styles.catGrid}>
          {categories.map((cat) => {
            const active = selectedCats.includes(cat.id);
            return (
              <Pressable
                key={cat.id}
                onPress={() => toggleCat(cat.id)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {cat.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <PrimaryButton
          title="Save & enter Revalue"
          onPress={handleSave}
          style={{ marginTop: Spacing.lg }}
        />
      </ScrollView>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.section,
  },
  skipText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  avatarSection: {
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  label: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.lightGreen,
  },
  chipText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  chipTextActive: {
    fontFamily: FontFamily.bodySemiBold,
    color: Colors.primaryDark,
  },
});
