import React from 'react';
import { Image, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily, Radius } from '@/theme/tokens';
import type { ExchangeType, VerificationStatus } from '@/types/models';

export function VerificationBadge({
  status,
  compact = false,
}: {
  status: VerificationStatus;
  compact?: boolean;
}) {
  if (status === 'verified') {
    return (
      <View style={[styles.badge, { backgroundColor: Colors.lightGreen }]}>
        <Ionicons name="checkmark-circle" size={13} color={Colors.primary} />
        {!compact && (
          <Text style={[styles.badgeText, { color: Colors.primaryDark }]}>
            Verified Student
          </Text>
        )}
      </View>
    );
  }
  if (status === 'pending') {
    return (
      <View style={[styles.badge, { backgroundColor: Colors.lightYellow }]}>
        <Ionicons name="time-outline" size={13} color="#B87600" />
        {!compact && (
          <Text style={[styles.badgeText, { color: '#9C6300' }]}>
            Verification Pending
          </Text>
        )}
      </View>
    );
  }
  if (status === 'rejected') {
    return (
      <View style={[styles.badge, { backgroundColor: Colors.lightRed }]}>
        <Ionicons name="alert-circle" size={13} color={Colors.error} />
        {!compact && (
          <Text style={[styles.badgeText, { color: Colors.error }]}>
            Verification Rejected
          </Text>
        )}
      </View>
    );
  }
  return (
    <View style={[styles.badge, { backgroundColor: Colors.surfaceMuted }]}>
      <Ionicons name="shield-outline" size={13} color={Colors.textSecondary} />
      {!compact && (
        <Text style={[styles.badgeText, { color: Colors.textSecondary }]}>
          Unverified
        </Text>
      )}
    </View>
  );
}

const EXCHANGE_META: Record<
  ExchangeType,
  { label: string; bg: string; color: string }
> = {
  sell: { label: 'Buy / Sell', bg: Colors.lightGreen, color: Colors.primaryDark },
  lend: { label: 'Borrow / Lend', bg: Colors.lightBlue, color: Colors.secondaryDark },
  swap: { label: 'Swap', bg: Colors.lightYellow, color: '#9C6300' },
  free: { label: 'Free', bg: Colors.lightGreen, color: Colors.primary },
  wanted: { label: 'Wanted', bg: Colors.surfaceMuted, color: Colors.deepTeal },
};

export function ExchangeTypeBadge({
  type,
  style,
}: {
  type: ExchangeType;
  style?: ViewStyle;
}) {
  const meta = EXCHANGE_META[type] ?? EXCHANGE_META.sell;
  return (
    <View style={[styles.badge, { backgroundColor: meta.bg }, style]}>
      <Text style={[styles.badgeText, { color: meta.color }]}>{meta.label}</Text>
    </View>
  );
}

export function PriceLabel({
  type,
  price,
  originalPrice,
  size = 'md',
}: {
  type: ExchangeType;
  price?: number | null;
  originalPrice?: number | null;
  size?: 'sm' | 'md' | 'lg';
}) {
  const fontSize = size === 'lg' ? 22 : size === 'md' ? 16 : 14;

  if (type === 'free') {
    return (
      <Text style={[styles.price, { fontSize, color: Colors.primary }]}>
        Free
      </Text>
    );
  }
  if (type === 'swap') {
    return (
      <Text style={[styles.price, { fontSize, color: '#9C6300' }]}>
        Swap
      </Text>
    );
  }
  if (type === 'lend') {
    return (
      <Text style={[styles.price, { fontSize, color: Colors.secondary }]}>
        {price && price > 0 ? `₹${price} deposit` : 'Borrow'}
      </Text>
    );
  }

  return (
    <View style={styles.priceRow}>
      <Text style={[styles.price, { fontSize, color: Colors.deepTeal }]}>
        {price !== null && price !== undefined ? `₹${price.toLocaleString('en-IN')}` : 'Offer'}
      </Text>
      {originalPrice && price && originalPrice > price ? (
        <Text style={styles.originalPrice}>
          ₹{originalPrice.toLocaleString('en-IN')}
        </Text>
      ) : null}
    </View>
  );
}

export function UserAvatar({
  uri,
  name,
  size = 40,
}: {
  uri?: string | null;
  name: string;
  size?: number;
}) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: Colors.lightGreen,
        }}
      />
    );
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: Colors.lightGreen,
        borderWidth: 1,
        borderColor: Colors.border,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text
        style={{
          fontFamily: FontFamily.headingBold,
          fontSize: Math.max(12, size * 0.36),
          color: Colors.deepTeal,
        }}
      >
        {initials || 'R'}
      </Text>
    </View>
  );
}

export function RatingStars({
  rating,
  count,
  size = 14,
}: {
  rating: number;
  count?: number;
  size?: number;
}) {
  return (
    <View style={styles.ratingRow}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Ionicons
          key={star}
          name={
            rating >= star
              ? 'star'
              : rating >= star - 0.5
              ? 'star-half'
              : 'star-outline'
          }
          size={size}
          color={Colors.accent}
        />
      ))}
      <Text style={styles.ratingValue}>{rating.toFixed(1)}</Text>
      {count !== undefined && (
        <Text style={styles.ratingCount}>({count})</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    gap: 4,
  },
  badgeText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 11,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  price: {
    fontFamily: FontFamily.headingBold,
  },
  originalPrice: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingValue: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12,
    color: Colors.textPrimary,
    marginLeft: 3,
  },
  ratingCount: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
