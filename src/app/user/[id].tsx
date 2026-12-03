import React, { useMemo, useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { AppHeader, MobileShell } from '@/components/Layout';
import { RatingStars, UserAvatar, VerificationBadge } from '@/components/Badges';
import { CompactProductCard } from '@/components/ProductCard';
import { ReviewCard } from '@/components/ExchangeWidgets';
import { PrimaryButton } from '@/components/Buttons';
import { ConfirmationDialog, EmptyState } from '@/components/Feedback';
import { Colors, FontFamily, Radius, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

export default function PublicUserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const currentUser = useCurrentUser();
  const profile = useAppStore((s) => s.profiles.find((p) => p.id === id));
  const listings = useAppStore((s) => s.listings);
  const exchanges = useAppStore((s) => s.exchanges);
  const reviews = useAppStore((s) => s.reviews);
  const blockUser = useAppStore((s) => s.blockUser);
  const reportContent = useAppStore((s) => s.reportContent);

  const [showBlockConfirm, setShowBlockConfirm] = useState(false);

  const activeListings = useMemo(
    () => listings.filter((l) => l.ownerId === id && l.status === 'active'),
    [listings, id]
  );

  const completedCount = useMemo(
    () =>
      exchanges.filter(
        (e) => (e.ownerId === id || e.initiatorId === id) && e.status === 'completed'
      ).length,
    [exchanges, id]
  );

  const userReviews = useMemo(
    () => reviews.filter((r) => r.revieweeId === id),
    [reviews, id]
  );

  if (!profile) {
    return (
      <MobileShell edges={['top', 'bottom']}>
        <AppHeader title="Student Profile" showBack />
        <EmptyState title="Profile not found" message="This student profile is unavailable." />
      </MobileShell>
    );
  }

  const avgRating =
    userReviews.length > 0
      ? userReviews.reduce((a, r) => a + r.rating, 0) / userReviews.length
      : null;

  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader title="Student Profile" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <UserAvatar uri={profile.avatarUrl} name={profile.fullName} size={64} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.name}>{profile.fullName}</Text>
              <Text style={styles.meta}>
                {profile.collegeName} · {profile.course} ({profile.academicYear})
              </Text>
              <VerificationBadge status={profile.verificationStatus} />
              {avgRating !== null && (
                <RatingStars rating={avgRating} count={userReviews.length} />
              )}
            </View>
          </View>

          {profile.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}

          <Text style={styles.statsLine}>
            {activeListings.length} active listings · {completedCount} completed exchanges · Member since{' '}
            {new Date(profile.createdAt).toLocaleDateString()}
          </Text>

          {currentUser?.id !== profile.id && (
            <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: 4 }}>
              <PrimaryButton
                title="Share"
                size="sm"
                variant="outline"
                onPress={() =>
                  Share.share({ message: `${profile.fullName} on Revalue` })
                }
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Report"
                size="sm"
                variant="outline"
                onPress={() =>
                  reportContent({
                    targetType: 'user',
                    targetId: profile.id,
                    targetTitle: profile.fullName,
                    reason: 'Reported from public profile',
                  })
                }
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Block"
                size="sm"
                variant="danger"
                onPress={() => setShowBlockConfirm(true)}
                style={{ flex: 1 }}
              />
            </View>
          )}
        </View>

        <Text style={styles.sectionTitle}>Active Listings ({activeListings.length})</Text>
        {activeListings.length === 0 ? (
          <Text style={styles.emptyText}>No active listings right now.</Text>
        ) : (
          <View style={{ gap: Spacing.sm }}>
            {activeListings.map((l) => (
              <CompactProductCard
                key={l.id}
                listing={l}
                onPress={() => router.push(`/listing/${l.id}`)}
              />
            ))}
          </View>
        )}

        <Text style={styles.sectionTitle}>Reviews ({userReviews.length})</Text>
        {userReviews.length === 0 ? (
          <Text style={styles.emptyText}>No reviews yet.</Text>
        ) : (
          <View style={{ gap: Spacing.sm }}>
            {userReviews.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </View>
        )}
      </ScrollView>

      <ConfirmationDialog
        visible={showBlockConfirm}
        title={`Block ${profile.fullName}?`}
        message="You won't receive messages or see listings from this student."
        confirmLabel="Block"
        destructive
        onCancel={() => setShowBlockConfirm(false)}
        onConfirm={() => {
          blockUser(profile.id);
          setShowBlockConfirm(false);
          router.back();
        }}
      />
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'center',
  },
  name: {
    fontFamily: FontFamily.headingBold,
    fontSize: 18,
    color: Colors.deepTeal,
  },
  meta: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  bio: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  statsLine: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  sectionTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 16,
    color: Colors.deepTeal,
    marginTop: Spacing.sm,
  },
  emptyText: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
});
