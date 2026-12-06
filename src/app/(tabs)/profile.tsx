import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, MobileShell } from '@/components/Layout';
import { RatingStars, UserAvatar, VerificationBadge } from '@/components/Badges';
import { CompactProductCard } from '@/components/ProductCard';
import { ReviewCard } from '@/components/ExchangeWidgets';
import { ConfirmationDialog } from '@/components/Feedback';
import { PrimaryButton } from '@/components/Buttons';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

export default function ProfileTabScreen() {
  const user = useCurrentUser();
  const listings = useAppStore((s) => s.listings);
  const exchanges = useAppStore((s) => s.exchanges);
  const reviews = useAppStore((s) => s.reviews);
  const coinTransactions = useAppStore((s) => s.coinTransactions);
  const deleteListing = useAppStore((s) => s.deleteListing);
  const setListingStatus = useAppStore((s) => s.setListingStatus);

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const myListings = useMemo(() => {
    const id = user?.id ?? '';
    return listings.filter((l) => l.ownerId === id && l.status !== 'removed');
  }, [listings, user]);

  const stats = useMemo(() => {
    const id = user?.id ?? '';
    const activeListings = myListings.filter((l) => l.status === 'active').length;
    const completed = exchanges.filter(
      (e) => (e.ownerId === id || e.initiatorId === id) && e.status === 'completed'
    );
    const sold = completed.filter((e) => e.ownerId === id && e.exchangeType === 'sell').length;
    const lent = completed.filter((e) => e.ownerId === id && e.exchangeType === 'lend').length;
    const donated = completed.filter((e) => e.ownerId === id && e.exchangeType === 'free').length;
    return { activeListings, completedCount: completed.length, sold, lent, donated };
  }, [user, myListings, exchanges]);

  const userReviews = useMemo(
    () => reviews.filter((r) => r.revieweeId === user?.id),
    [reviews, user]
  );

  const myCoinTxs = useMemo(
    () => coinTransactions.filter((t) => t.userId === user?.id).slice(0, 4),
    [coinTransactions, user]
  );

  const avgRating =
    userReviews.length > 0
      ? userReviews.reduce((acc, r) => acc + r.rating, 0) / userReviews.length
      : null;

  if (!user) return null;

  return (
    <MobileShell edges={['top']}>
      <AppHeader
        title="Profile"
        rightAction={
          <Pressable
            onPress={() => router.push('/settings')}
            style={styles.iconBtn}
            accessibilityLabel="Settings"
          >
            <Ionicons name="settings-outline" size={20} color={Colors.deepTeal} />
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Deep Teal Banner + Overlapping Avatar Card */}
        <View style={styles.profileCard}>
          <View style={styles.bannerTop}>
            <View style={styles.campusTag}>
              <Ionicons name="school-outline" size={12} color={Colors.lightGreen} />
              <Text style={styles.campusTagText}>{user.collegeName}</Text>
            </View>
          </View>

          <View style={styles.profileBody}>
            <View style={styles.avatarOverlap}>
              <UserAvatar uri={user.avatarUrl} name={user.fullName} size={76} />
            </View>

            <View style={styles.nameBlock}>
              <Text style={styles.name}>{user.fullName}</Text>
              <Text style={styles.college}>
                {user.course} · {user.academicYear}
              </Text>
              {user.campus ? (
                <Text style={styles.campusSub}>{user.campus}</Text>
              ) : null}
              <View style={{ marginTop: 6 }}>
                <VerificationBadge status={user.verificationStatus} />
              </View>
            </View>

            {user.bio ? <Text style={styles.bio}>{user.bio}</Text> : null}

            {avgRating !== null && (
              <View style={{ marginTop: 2 }}>
                <RatingStars rating={avgRating} count={userReviews.length} />
              </View>
            )}

            <View style={styles.actionsRow}>
              <PrimaryButton
                title="Edit profile"
                variant="outline"
                size="sm"
                onPress={() => router.push('/(auth)/complete-profile')}
                style={{ flex: 1 }}
              />
              {user.verificationStatus !== 'verified' && (
                <PrimaryButton
                  title="Verify student ID"
                  size="sm"
                  onPress={() => router.push('/(auth)/verify-college')}
                  style={{ flex: 1 }}
                />
              )}
            </View>
          </View>
        </View>

        {/* Interactive Stat Cards */}
        <View style={styles.statsGrid}>
          <StatTile
            icon="pricetag-outline"
            value={stats.activeListings}
            label="Active"
            color={Colors.primary}
            bg={Colors.lightGreen}
            onPress={() =>
              router.push({ pathname: '/(tabs)/activity', params: { tab: 'listings' } })
            }
          />
          <StatTile
            icon="checkmark-done-outline"
            value={stats.completedCount}
            label="Completed"
            color={Colors.secondary}
            bg={Colors.lightBlue}
            onPress={() =>
              router.push({ pathname: '/(tabs)/activity', params: { tab: 'requests' } })
            }
          />
          <StatTile
            icon="bag-check-outline"
            value={stats.sold}
            label="Sold"
            color="#9C6300"
            bg={Colors.lightYellow}
            onPress={() =>
              router.push({ pathname: '/(tabs)/activity', params: { tab: 'sales' } })
            }
          />
          <StatTile
            icon="heart-outline"
            value={stats.lent + stats.donated}
            label="Shared"
            color={Colors.primaryDark}
            bg={Colors.lightGreen}
            onPress={() =>
              router.push({ pathname: '/(tabs)/activity', params: { tab: 'lent' } })
            }
          />
        </View>

        {/* Revalue Coins Reward Wallet */}
        <View style={styles.coinsCard}>
          <View style={styles.coinsHeader}>
            <View style={styles.coinsIcon}>
              <Ionicons name="sparkles" size={20} color="#9C6300" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.coinsTitle}>Revalue Coins</Text>
              <Text style={styles.coinsSub}>
                Redeem for merch & company coupons
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.coinsBalance}>{user.coinsBalance ?? 0}</Text>
              <Pressable onPress={() => router.push('/rewards')}>
                <Text style={styles.coinsValue}>Rewards Store →</Text>
              </Pressable>
            </View>
          </View>
          {myCoinTxs.length > 0 && (
            <View style={styles.coinsHistory}>
              {myCoinTxs.map((tx) => (
                <View key={tx.id} style={styles.coinTxRow}>
                  <Text style={styles.coinTxTitle} numberOfLines={1}>
                    {tx.title}
                  </Text>
                  <Text
                    style={[
                      styles.coinTxAmount,
                      {
                        color:
                          tx.type === 'earned' ? Colors.primaryDark : Colors.error,
                      },
                    ]}
                  >
                    {tx.type === 'earned' ? `+${tx.coins}` : `-${tx.coins}`}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Manage My Listings directly from Profile */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Listings ({myListings.length})</Text>
          <Pressable onPress={() => router.push('/(tabs)/sell')}>
            <Text style={styles.addLink}>+ New listing</Text>
          </Pressable>
        </View>

        {myListings.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              You have not listed any items yet. Tap &ldquo;+ New listing&rdquo; to share something with your campus.
            </Text>
          </View>
        ) : (
          <View style={{ gap: Spacing.md }}>
            {myListings.map((item) => (
              <View key={item.id} style={styles.listingManageCard}>
                <CompactProductCard
                  listing={item}
                  onPress={() => router.push(`/listing/${item.id}`)}
                />
                <View style={styles.manageRow}>
                  <View style={styles.statusPill}>
                    <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <PrimaryButton
                      title="Edit"
                      size="sm"
                      variant="outline"
                      onPress={() => router.push(`/listing/edit/${item.id}`)}
                    />
                    <PrimaryButton
                      title={item.status === 'active' ? 'Reserve' : 'Activate'}
                      size="sm"
                      variant="secondary"
                      onPress={() =>
                        setListingStatus(
                          item.id,
                          item.status === 'active' ? 'reserved' : 'active'
                        )
                      }
                    />
                    <PrimaryButton
                      title="Delete"
                      size="sm"
                      variant="danger"
                      onPress={() => setDeleteTargetId(item.id)}
                    />
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Quick Navigation */}
        <View style={styles.menuCard}>
          <MenuRow
            icon="gift-outline"
            iconBg={Colors.lightYellow}
            iconColor="#9C6300"
            label="Rewards Store (Merch & Coupons)"
            onPress={() => router.push('/rewards')}
          />
          <MenuRow
            icon="chatbubbles-outline"
            iconBg={Colors.lightGreen}
            iconColor={Colors.primaryDark}
            label="Messages & Inbox"
            onPress={() => router.push('/inbox')}
          />
          <MenuRow
            icon="notifications-outline"
            iconBg={Colors.lightBlue}
            iconColor={Colors.secondaryDark}
            label="Notifications"
            onPress={() => router.push('/notifications')}
          />
          <MenuRow
            icon="shield-checkmark-outline"
            iconBg={Colors.lightYellow}
            iconColor="#9C6300"
            label="Safety & Community Guidelines"
            onPress={() => router.push('/settings/guidelines')}
          />
          <MenuRow
            icon="settings-outline"
            iconBg={Colors.surfaceMuted}
            iconColor={Colors.deepTeal}
            label="Account Settings & Privacy"
            onPress={() => router.push('/settings')}
          />
          {user.role === 'admin' && (
            <MenuRow
              icon="construct-outline"
              iconBg={Colors.lightGreen}
              iconColor={Colors.primary}
              label="Admin & Moderation Panel"
              onPress={() => router.push('/admin')}
              highlight
            />
          )}
        </View>

        {/* Reviews */}
        <Text style={styles.sectionTitle}>Community Reviews</Text>
        {userReviews.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              No reviews yet. Reviews appear here after completed campus exchanges.
            </Text>
          </View>
        ) : (
          <View style={{ gap: Spacing.md }}>
            {userReviews.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </View>
        )}
      </ScrollView>

      <ConfirmationDialog
        visible={Boolean(deleteTargetId)}
        title="Delete listing?"
        message="This will permanently remove your listing from Revalue."
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) {
            deleteListing(deleteTargetId);
          }
          setDeleteTargetId(null);
        }}
      />
    </MobileShell>
  );
}

function StatTile({
  icon,
  value,
  label,
  color,
  bg,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  value: number;
  label: string;
  color: string;
  bg: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.statTile, pressed && { opacity: 0.85 }]}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
    >
      <View style={[styles.statIcon, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={16} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Pressable>
  );
}

function MenuRow({
  icon,
  iconBg,
  iconColor,
  label,
  onPress,
  highlight = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  label: string;
  onPress: () => void;
  highlight?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={styles.menuRow}>
      <View style={[styles.menuIconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <Text
        style={[
          styles.menuLabel,
          highlight && { color: Colors.primaryDark, fontFamily: FontFamily.bodySemiBold },
        ]}
      >
        {label}
      </Text>
      <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  profileCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.card,
  },
  bannerTop: {
    height: 76,
    backgroundColor: Colors.deepTeal,
    padding: Spacing.md,
    alignItems: 'flex-end',
  },
  campusTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  campusTagText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 11,
    color: Colors.lightGreen,
  },
  profileBody: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  avatarOverlap: {
    marginTop: -38,
    alignSelf: 'flex-start',
    borderRadius: 42,
    borderWidth: 3,
    borderColor: Colors.surface,
    backgroundColor: Colors.surface,
    ...Shadows.card,
  },
  nameBlock: {
    gap: 2,
  },
  name: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 20,
    color: Colors.deepTeal,
  },
  college: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13.5,
    color: Colors.textSecondary,
  },
  campusSub: {
    fontFamily: FontFamily.body,
    fontSize: 12.5,
    color: Colors.textMuted,
  },
  bio: {
    fontFamily: FontFamily.body,
    fontSize: 13.5,
    color: Colors.textPrimary,
    lineHeight: 19,
    marginTop: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  statTile: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    gap: 4,
    ...Shadows.card,
  },
  statIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontFamily: FontFamily.headingBold,
    fontSize: 17,
    color: Colors.deepTeal,
  },
  statLabel: {
    fontFamily: FontFamily.body,
    fontSize: 11,
    color: Colors.textSecondary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 16,
    color: Colors.deepTeal,
  },
  addLink: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    color: Colors.primary,
  },
  listingManageCard: {
    gap: 8,
  },
  manageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  statusPill: {
    backgroundColor: Colors.lightGreen,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  statusText: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 10,
    color: Colors.primaryDark,
  },
  menuCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.card,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceMuted,
  },
  menuIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    flex: 1,
    fontFamily: FontFamily.bodyMedium,
    fontSize: 14.5,
    color: Colors.textPrimary,
  },
  emptyBox: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },
  emptyText: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  coinsCard: {
    backgroundColor: Colors.lightYellow,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: '#F3D9A6',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  coinsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  coinsIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinsTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 15.5,
    color: Colors.deepTeal,
  },
  coinsSub: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: '#9C6300',
  },
  coinsBalance: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 20,
    color: Colors.deepTeal,
  },
  coinsValue: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 11.5,
    color: '#9C6300',
  },
  coinsHistory: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(156, 99, 0, 0.15)',
    paddingTop: Spacing.sm,
    gap: 6,
  },
  coinTxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  coinTxTitle: {
    flex: 1,
    fontFamily: FontFamily.body,
    fontSize: 12.5,
    color: Colors.textPrimary,
  },
  coinTxAmount: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 12.5,
  },
});
