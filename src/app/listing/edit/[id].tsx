import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, MobileShell } from '@/components/Layout';
import { AppTextInput } from '@/components/Inputs';
import { PrimaryButton } from '@/components/Buttons';
import { ExchangeTypeBadge } from '@/components/Badges';
import { ImageUploader } from '@/components/ImageWidgets';
import { EmptyState } from '@/components/Feedback';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import type { ListingStatus, ProductCondition } from '@/types/models';

const CONDITIONS: { key: ProductCondition; label: string }[] = [
  { key: 'new', label: 'New' },
  { key: 'like_new', label: 'Like new' },
  { key: 'good', label: 'Good' },
  { key: 'fair', label: 'Fair' },
  { key: 'needs_repair', label: 'Needs repair' },
];

const STATUSES: { key: ListingStatus; label: string }[] = [
  { key: 'active', label: 'Active' },
  { key: 'reserved', label: 'Reserved' },
  { key: 'unavailable', label: 'Unavailable' },
];

export default function EditListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const listing = useAppStore((s) => s.listings.find((l) => l.id === id));
  const updateListing = useAppStore((s) => s.updateListing);

  const [title, setTitle] = useState(listing?.title ?? '');
  const [description, setDescription] = useState(listing?.description ?? '');
  const [condition, setCondition] = useState<ProductCondition>(listing?.condition ?? 'good');
  const [status, setStatus] = useState<ListingStatus>(listing?.status ?? 'active');
  const [images, setImages] = useState<string[]>(listing?.images ?? []);
  const [campusLocation, setCampusLocation] = useState(listing?.campusLocation ?? '');

  // Exchange-specific
  const [price, setPrice] = useState(listing?.price ? String(listing.price) : '');
  const [originalPrice, setOriginalPrice] = useState(
    listing?.originalPrice ? String(listing.originalPrice) : ''
  );
  const [isNegotiable, setIsNegotiable] = useState(listing?.isNegotiable ?? false);
  const [minDays, setMinDays] = useState(
    listing?.borrowingMinDays ? String(listing.borrowingMinDays) : '1'
  );
  const [maxDays, setMaxDays] = useState(
    listing?.borrowingMaxDays ? String(listing.borrowingMaxDays) : '7'
  );
  const [deposit, setDeposit] = useState(
    listing?.refundableDeposit ? String(listing.refundableDeposit) : ''
  );
  const [borrowConditions, setBorrowConditions] = useState(
    listing?.borrowingConditions ?? ''
  );
  const [desiredItem, setDesiredItem] = useState(listing?.desiredItem ?? '');
  const [pickupInstructions, setPickupInstructions] = useState(
    listing?.pickupInstructions ?? ''
  );
  const [error, setError] = useState<string | null>(null);

  if (!listing) {
    return (
      <MobileShell edges={['top', 'bottom']}>
        <AppHeader title="Edit Listing" showBack />
        <EmptyState title="Listing not found" message="Could not find this listing." />
      </MobileShell>
    );
  }

  const handleSave = () => {
    setError(null);
    if (title.trim().length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    if (!campusLocation.trim()) {
      setError('Campus pickup location is required.');
      return;
    }

    const res = updateListing(listing.id, {
      title: title.trim(),
      description: description.trim(),
      condition,
      status,
      images,
      campusLocation: campusLocation.trim(),
      price:
        listing.exchangeType === 'free'
          ? 0
          : listing.exchangeType === 'lend'
          ? deposit
            ? Number(deposit)
            : 0
          : price
          ? Number(price)
          : null,
      originalPrice: originalPrice ? Number(originalPrice) : null,
      isNegotiable,
      borrowingMinDays: listing.exchangeType === 'lend' ? Number(minDays) || 1 : undefined,
      borrowingMaxDays: listing.exchangeType === 'lend' ? Number(maxDays) || 7 : undefined,
      refundableDeposit: deposit ? Number(deposit) : null,
      borrowingConditions: borrowConditions.trim(),
      desiredItem: desiredItem.trim(),
      pickupInstructions: pickupInstructions.trim(),
    });
    if (!res.ok) {
      setError(res.error ?? 'Failed to update.');
      return;
    }
    router.back();
  };

  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader
        title="Edit Listing"
        subtitle={listing.categoryName}
        showBack
        rightAction={<ExchangeTypeBadge type={listing.exchangeType} />}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {error && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color={Colors.error} />
            <Text style={styles.error}>{error}</Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Photos</Text>
          <ImageUploader images={images} onChange={setImages} maxImages={5} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Basic details</Text>
          <AppTextInput label="Title" value={title} onChangeText={setTitle} />
          <AppTextInput
            label="Description"
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <Text style={styles.fieldLabel}>Condition</Text>
          <View style={styles.chipWrap}>
            {CONDITIONS.map((c) => {
              const active = condition === c.key;
              return (
                <Pressable
                  key={c.key}
                  onPress={() => setCondition(c.key)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {c.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <AppTextInput
            label="Campus pickup location"
            value={campusLocation}
            onChangeText={setCampusLocation}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Exchange terms</Text>

          {listing.exchangeType === 'sell' && (
            <>
              <AppTextInput
                label="Selling price (₹)"
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
              />
              <AppTextInput
                label="Original MRP (optional)"
                value={originalPrice}
                onChangeText={setOriginalPrice}
                keyboardType="numeric"
              />
              <Pressable
                onPress={() => setIsNegotiable((v) => !v)}
                style={styles.toggleRow}
              >
                <Text style={styles.toggleLabel}>Open to price negotiation</Text>
                <Ionicons
                  name={isNegotiable ? 'checkbox' : 'square-outline'}
                  size={22}
                  color={isNegotiable ? Colors.primary : Colors.textSecondary}
                />
              </Pressable>
            </>
          )}

          {listing.exchangeType === 'lend' && (
            <>
              <View style={{ flexDirection: 'row', gap: Spacing.md }}>
                <AppTextInput
                  label="Min days"
                  value={minDays}
                  onChangeText={setMinDays}
                  keyboardType="numeric"
                  containerStyle={{ flex: 1 }}
                />
                <AppTextInput
                  label="Max days"
                  value={maxDays}
                  onChangeText={setMaxDays}
                  keyboardType="numeric"
                  containerStyle={{ flex: 1 }}
                />
              </View>
              <AppTextInput
                label="Refundable deposit (₹, optional)"
                value={deposit}
                onChangeText={setDeposit}
                keyboardType="numeric"
              />
              <AppTextInput
                label="Borrowing conditions"
                value={borrowConditions}
                onChangeText={setBorrowConditions}
                multiline
              />
            </>
          )}

          {listing.exchangeType === 'swap' && (
            <AppTextInput
              label="Desired item or category"
              value={desiredItem}
              onChangeText={setDesiredItem}
            />
          )}

          {listing.exchangeType === 'free' && (
            <AppTextInput
              label="Pickup instructions"
              value={pickupInstructions}
              onChangeText={setPickupInstructions}
              multiline
            />
          )}

          {listing.exchangeType === 'wanted' && (
            <AppTextInput
              label="Target budget (₹)"
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
            />
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Availability status</Text>
          <View style={styles.chipWrap}>
            {STATUSES.map((st) => {
              const active = status === st.key;
              return (
                <Pressable
                  key={st.key}
                  onPress={() => setStatus(st.key)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {st.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <PrimaryButton title="Save changes" onPress={handleSave} />
      </ScrollView>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.lightRed,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  error: {
    flex: 1,
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: Colors.error,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  cardTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 16,
    color: Colors.deepTeal,
    marginBottom: 2,
  },
  fieldLabel: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.sm,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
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
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  toggleLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 14,
    color: Colors.textPrimary,
  },
});
