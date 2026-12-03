import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
import type { Category, Listing } from '@/types/models';
import { ExchangeTypeBadge, PriceLabel, UserAvatar, VerificationBadge } from './Badges';

const CONDITION_LABELS: Record<Listing['condition'], string> = {
  new: 'New',
  like_new: 'Like new',
  good: 'Good',
  fair: 'Fair',
  needs_repair: 'Needs repair',
};

export function ProductCard({
  listing,
  isSaved = false,
  onPress,
  onToggleSave,
  horizontal = false,
}: {
  listing: Listing;
  isSaved?: boolean;
  onPress: () => void;
  onToggleSave?: () => void;
  horizontal?: boolean;
}) {
  const [imgError, setImgError] = useState(false);
  const imageUri =
    listing.images[0] ??
    'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=600&q=80';

  const discountPct =
    listing.exchangeType === 'sell' &&
    listing.originalPrice &&
    listing.price &&
    listing.originalPrice > listing.price
      ? Math.round(((listing.originalPrice - listing.price) / listing.originalPrice) * 100)
      : null;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        horizontal ? styles.cardHorizontal : styles.card,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${listing.title}, ${listing.exchangeType}`}
    >
      <View style={[styles.imageWrap, horizontal && styles.imageWrapHorizontal]}>
        {imgError ? (
          <View style={styles.imageFallback}>
            <Ionicons name="image-outline" size={32} color={Colors.primary} />
          </View>
        ) : (
          <Image
            source={{ uri: imageUri }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImgError(true)}
          />
        )}

        <View style={styles.topRowOverlay}>
          <ExchangeTypeBadge type={listing.exchangeType} />
          {onToggleSave && (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onToggleSave();
              }}
              hitSlop={8}
              style={styles.saveBtn}
              accessibilityLabel={isSaved ? 'Remove from saved' : 'Save item'}
            >
              <Ionicons
                name={isSaved ? 'heart' : 'heart-outline'}
                size={16}
                color={isSaved ? Colors.error : Colors.deepTeal}
              />
            </Pressable>
          )}
        </View>

        <View style={styles.bottomOverlay}>
          <View style={styles.conditionPill}>
            <Text style={styles.conditionText}>
              {CONDITION_LABELS[listing.condition]}
            </Text>
          </View>
          {discountPct !== null && discountPct >= 10 && (
            <View style={styles.discountPill}>
              <Text style={styles.discountText}>-{discountPct}%</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.categoryText} numberOfLines={1}>
          {listing.categoryName}
        </Text>
        <Text style={styles.title} numberOfLines={2}>
          {listing.title}
        </Text>

        <View style={styles.priceRow}>
          <PriceLabel
            type={listing.exchangeType}
            price={listing.price}
            originalPrice={listing.originalPrice}
            size="md"
          />
          {listing.isNegotiable && listing.exchangeType === 'sell' && (
            <Text style={styles.negTag}>Negotiable</Text>
          )}
        </View>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={12} color={Colors.textMuted} />
          <Text style={styles.locationText} numberOfLines={1}>
            {listing.exchangeType === 'lend' && listing.borrowingMaxDays
              ? `Up to ${listing.borrowingMaxDays}d · ${listing.campusLocation}`
              : listing.campusLocation}
          </Text>
        </View>

        <View style={styles.sellerRow}>
          <UserAvatar
            uri={listing.ownerAvatar}
            name={listing.ownerName}
            size={20}
          />
          <Text style={styles.sellerName} numberOfLines={1}>
            {listing.ownerName.replace(' (Demo)', '')}
          </Text>
          <VerificationBadge status={listing.ownerVerification} compact />
        </View>
      </View>
    </Pressable>
  );
}

export function CompactProductCard({
  listing,
  onPress,
}: {
  listing: Listing;
  onPress: () => void;
}) {
  const imageUri =
    listing.images[0] ??
    'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=400&q=80';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.compactCard, pressed && styles.pressed]}
    >
      <Image source={{ uri: imageUri }} style={styles.compactImage} />
      <View style={styles.compactInfo}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <ExchangeTypeBadge type={listing.exchangeType} />
          <Text style={styles.compactLoc} numberOfLines={1}>
            {listing.campusLocation}
          </Text>
        </View>
        <Text style={styles.compactTitle} numberOfLines={1}>
          {listing.title}
        </Text>
        <PriceLabel type={listing.exchangeType} price={listing.price} size="sm" />
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
    </Pressable>
  );
}

export function CategoryCard({
  category,
  selected = false,
  onPress,
}: {
  category: Category;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.catCard,
        selected && styles.catCardSelected,
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.catIconWrap,
          selected && { backgroundColor: Colors.primary },
        ]}
      >
        <Ionicons
          name={category.icon as keyof typeof Ionicons.glyphMap}
          size={20}
          color={selected ? Colors.white : Colors.primary}
        />
      </View>
      <Text
        style={[styles.catLabel, selected && styles.catLabelSelected]}
        numberOfLines={1}
      >
        {category.name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.card,
    flex: 1,
  },
  cardHorizontal: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.card,
    width: 204,
    minWidth: 204,
    flexGrow: 0,
    flexShrink: 0,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  imageWrap: {
    width: '100%',
    height: 152,
    backgroundColor: Colors.surfaceMuted,
    position: 'relative',
  },
  imageWrapHorizontal: {
    height: 142,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topRowOverlay: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  saveBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  conditionPill: {
    backgroundColor: 'rgba(23, 67, 74, 0.78)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  conditionText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 10.5,
    color: Colors.white,
  },
  discountPill: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  discountText: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 10.5,
    color: Colors.deepTeal,
  },
  body: {
    padding: Spacing.md,
    gap: 4,
  },
  categoryText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 10.5,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    color: Colors.secondary,
  },
  title: {
    fontFamily: FontFamily.headingBold,
    fontSize: 14,
    lineHeight: 19,
    color: Colors.textPrimary,
    minHeight: 38,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  negTag: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 10,
    color: Colors.secondaryDark,
    backgroundColor: Colors.lightBlue,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  locationText: {
    flex: 1,
    fontFamily: FontFamily.body,
    fontSize: 11.5,
    color: Colors.textSecondary,
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 7,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceMuted,
    gap: 6,
  },
  sellerName: {
    flex: 1,
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  compactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.sm,
    gap: Spacing.md,
    ...Shadows.card,
  },
  compactImage: {
    width: 68,
    height: 68,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceMuted,
  },
  compactInfo: {
    flex: 1,
    gap: 4,
  },
  compactLoc: {
    flex: 1,
    fontFamily: FontFamily.body,
    fontSize: 11,
    color: Colors.textMuted,
  },
  compactTitle: {
    fontFamily: FontFamily.headingSemiBold,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  catCard: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    width: 92,
    minWidth: 92,
    flexGrow: 0,
    flexShrink: 0,
    gap: 6,
    ...Shadows.card,
  },
  catCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.lightGreen,
  },
  catIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 11.5,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  catLabelSelected: {
    fontFamily: FontFamily.bodySemiBold,
    color: Colors.primaryDark,
  },
});
