import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { MobileShell } from '@/components/Layout';
import { RevalueLogo } from '@/components/RevalueLogo';
import { SearchBar } from '@/components/Inputs';
import { CategoryCard, ProductCard } from '@/components/ProductCard';
import { UserAvatar } from '@/components/Badges';
import { EmptyState } from '@/components/Feedback';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';
import type { ExchangeType, Listing } from '@/types/models';

const QUICK_ACTIONS: {
  label: string;
  sub: string;
  type: ExchangeType;
  icon: keyof typeof Ionicons.glyphMap;
  bg: string;
  color: string;
}[] = [
  { label: 'Buy', sub: 'Affordable deals', type: 'sell', icon: 'bag-handle-outline', bg: Colors.lightGreen, color: Colors.primaryDark },
  { label: 'Borrow', sub: 'Short-term use', type: 'lend', icon: 'time-outline', bg: Colors.lightBlue, color: Colors.secondaryDark },
  { label: 'Swap', sub: 'Trade items', type: 'swap', icon: 'repeat-outline', bg: Colors.lightYellow, color: '#9C6300' },
  { label: 'Free', sub: 'Zero cost', type: 'free', icon: 'gift-outline', bg: Colors.lightGreen, color: Colors.primary },
];

export default function HomeScreen() {
  const user = useCurrentUser();
  const listings = useAppStore((s) => s.listings);
  const allCategories = useAppStore((s) => s.categories);
  const savedIdsMap = useAppStore((s) => s.savedIds);
  const recentlyViewedIds = useAppStore((s) => s.recentlyViewedIds);
  const notifications = useAppStore((s) => s.notifications);
  const conversations = useAppStore((s) => s.conversations);
  const blockedMap = useAppStore((s) => s.blockedUserIds);
  const toggleSaveListing = useAppStore((s) => s.toggleSaveListing);

  const categories = useMemo(
    () => allCategories.filter((c) => c.isActive).slice(0, 8),
    [allCategories]
  );

  const savedIds = useMemo(
    () => (user ? savedIdsMap[user.id] ?? [] : []),
    [user, savedIdsMap]
  );
  const blockedIds = useMemo(
    () => (user ? blockedMap[user.id] ?? [] : []),
    [user, blockedMap]
  );

  const activeListings = useMemo(
    () =>
      listings.filter(
        (l) => l.status === 'active' && !blockedIds.includes(l.ownerId)
      ),
    [listings, blockedIds]
  );

  const unreadNotifs = notifications.filter(
    (n) => n.userId === user?.id && !n.isRead
  ).length;
  const unreadChats = conversations.filter(
    (c) => c.participantIds.includes(user?.id ?? '') && c.unreadCount > 0
  ).length;

  const recommended = useMemo(() => {
    const prefs = user?.preferredCategories ?? [];
    const scored = [...activeListings].sort((a, b) => {
      const aScore = (prefs.includes(a.categoryId) ? 2 : 0) + (a.collegeId === user?.collegeId ? 1 : 0);
      const bScore = (prefs.includes(b.categoryId) ? 2 : 0) + (b.collegeId === user?.collegeId ? 1 : 0);
      return bScore - aScore;
    });
    return scored.slice(0, 6);
  }, [activeListings, user]);

  const recentlyAdded = useMemo(
    () =>
      [...activeListings]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 6),
    [activeListings]
  );

  const popularCampus = useMemo(
    () =>
      [...activeListings]
        .sort((a, b) => b.viewsCount - a.viewsCount)
        .slice(0, 6),
    [activeListings]
  );

  const booksStudy = useMemo(
    () =>
      activeListings.filter(
        (l) => l.categoryId === 'cat-2' || l.categoryId === 'cat-3'
      ),
    [activeListings]
  );

  const electronics = useMemo(
    () => activeListings.filter((l) => l.categoryId === 'cat-1'),
    [activeListings]
  );

  const hostelEssentials = useMemo(
    () =>
      activeListings.filter(
        (l) =>
          l.categoryId === 'cat-5' ||
          l.categoryId === 'cat-4' ||
          l.categoryId === 'cat-6'
      ),
    [activeListings]
  );

  const freeItems = useMemo(
    () => activeListings.filter((l) => l.exchangeType === 'free'),
    [activeListings]
  );

  const borrowItems = useMemo(
    () => activeListings.filter((l) => l.exchangeType === 'lend'),
    [activeListings]
  );

  const recentlyViewed = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => activeListings.find((l) => l.id === id))
        .filter((x): x is Listing => Boolean(x)),
    [recentlyViewedIds, activeListings]
  );

  const renderSection = (title: string, items: Listing[], filterType?: ExchangeType, filterCat?: string) => {
    if (items.length === 0) return null;
    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <View style={styles.countPill}>
              <Text style={styles.countText}>{items.length}</Text>
            </View>
          </View>
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/(tabs)/explore',
                params: {
                  ...(filterType ? { type: filterType } : {}),
                  ...(filterCat ? { categoryId: filterCat } : {}),
                },
              })
            }
          >
            <Text style={styles.seeAll}>See all →</Text>
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {items.map((item) => (
            <ProductCard
              key={item.id}
              listing={item}
              horizontal
              isSaved={savedIds.includes(item.id)}
              onToggleSave={() => toggleSaveListing(item.id)}
              onPress={() => router.push(`/listing/${item.id}`)}
            />
          ))}
        </ScrollView>
      </View>
    );
  };

  return (
    <MobileShell edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <View style={styles.brandLeft}>
            <RevalueLogo size={32} wordmarkSize={19} />
          </View>

          <View style={styles.topActions}>
            <Pressable
              onPress={() => router.push('/inbox')}
              style={styles.iconBtn}
              accessibilityLabel="Messages"
            >
              <Ionicons name="chatbubble-ellipses-outline" size={19} color={Colors.deepTeal} />
              {unreadChats > 0 && <View style={styles.badgeDot} />}
            </Pressable>

            <Pressable
              onPress={() => router.push('/notifications')}
              style={styles.iconBtn}
              accessibilityLabel="Notifications"
            >
              <Ionicons name="notifications-outline" size={19} color={Colors.deepTeal} />
              {unreadNotifs > 0 && <View style={styles.badgeDot} />}
            </Pressable>

            <Pressable onPress={() => router.push('/(tabs)/profile')}>
              <UserAvatar uri={user?.avatarUrl} name={user?.fullName ?? 'S'} size={36} />
            </Pressable>
          </View>
        </View>

        {/* Deep Teal Campus Hero */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.campusBadge}>
              <Ionicons name="school-outline" size={12} color={Colors.lightGreen} />
              <Text style={styles.campusBadgeText}>
                {user?.collegeName ?? 'Campus Community'}
              </Text>
            </View>
            <Text style={styles.liveCountText}>{activeListings.length} active</Text>
          </View>

          <Text style={styles.greeting}>Hey, DTUite!</Text>
          <Text style={styles.subGreeting}>
            What are you looking for on campus today?
          </Text>

          <SearchBar
            value=""
            onChangeText={() => {}}
            editable={false}
            onPress={() => router.push('/(tabs)/explore')}
            placeholder="Search books, headphones, cycles..."
            containerStyle={styles.heroSearch}
          />

          <View style={styles.heroStatsRow}>
            <View style={styles.heroStatPill}>
              <View style={[styles.statDot, { backgroundColor: Colors.primary }]} />
              <Text style={styles.heroStatText}>{freeItems.length} free items</Text>
            </View>
            <View style={styles.heroStatPill}>
              <View style={[styles.statDot, { backgroundColor: Colors.accent }]} />
              <Text style={styles.heroStatText}>{borrowItems.length} to borrow</Text>
            </View>
            <Pressable
              onPress={() => router.push('/rewards')}
              style={styles.heroCoinPill}
            >
              <Ionicons name="sparkles" size={12} color={Colors.accent} />
              <Text style={styles.heroCoinText}>
                {user?.coinsBalance ?? 0} Coins · Rewards →
              </Text>
            </Pressable>
          </View>
        </View>

        {/* 4 Horizontal Exchange Mode Cards */}
        <View style={styles.quickGrid}>
          {QUICK_ACTIONS.map((act) => (
            <Pressable
              key={act.type}
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/explore',
                  params: { type: act.type },
                })
              }
              style={({ pressed }) => [styles.quickCard, pressed && { opacity: 0.9 }]}
            >
              <View style={[styles.quickIcon, { backgroundColor: act.bg }]}>
                <Ionicons name={act.icon} size={20} color={act.color} />
              </View>
              <Text style={styles.quickLabel} numberOfLines={1}>
                {act.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Categories Strip */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Browse Categories</Text>
            <Pressable onPress={() => router.push('/(tabs)/explore')}>
              <Text style={styles.seeAll}>All 12 →</Text>
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          >
            {categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/explore',
                    params: { categoryId: cat.id },
                  })
                }
              />
            ))}
          </ScrollView>
        </View>

        {/* Prominent List an Item CTA */}
        <Pressable
          onPress={() => router.push('/(tabs)/sell')}
          style={styles.listCta}
        >
          <View style={styles.listCtaIcon}>
            <Ionicons name="leaf-outline" size={22} color={Colors.primaryDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.listCtaTitle}>Give things a second life</Text>
            <Text style={styles.listCtaSub}>
              Sell, lend, swap or donate unused gear in 60 seconds.
            </Text>
          </View>
          <View style={styles.listCtaBtn}>
            <Ionicons name="add" size={16} color={Colors.white} />
            <Text style={styles.listCtaBtnText}>List</Text>
          </View>
        </Pressable>

        {activeListings.length === 0 ? (
          <EmptyState
            title="Nothing here yet"
            message="Nothing here yet. Be the first to share something with your campus."
            actionLabel="List an item"
            onAction={() => router.push('/(tabs)/sell')}
          />
        ) : (
          <>
            {renderSection('Recommended for you', recommended)}
            {renderSection('Recently added', recentlyAdded)}
            {renderSection('Popular in your campus', popularCampus)}
            {renderSection('Books & study materials', booksStudy, undefined, 'cat-2')}
            {renderSection('Electronics & gadgets', electronics, undefined, 'cat-1')}
            {renderSection('Hostel & room essentials', hostelEssentials, undefined, 'cat-5')}
            {renderSection('Free & donated items', freeItems, 'free')}
            {renderSection('Borrow & lend', borrowItems, 'lend')}
            {renderSection('Recently viewed', recentlyViewed)}
          </>
        )}
      </ScrollView>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: Spacing.xxxl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badgeDot: {
    position: 'absolute',
    top: 7,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.accent,
  },
  heroCard: {
    margin: Spacing.lg,
    backgroundColor: Colors.deepTeal,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    ...Shadows.elevated,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  campusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  campusBadgeText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 11.5,
    color: Colors.lightGreen,
  },
  liveCountText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 11.5,
    color: 'rgba(255,255,255,0.75)',
  },
  greeting: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 25,
    color: Colors.white,
  },
  subGreeting: {
    fontFamily: FontFamily.body,
    fontSize: 13.5,
    color: 'rgba(255,255,255,0.82)',
    marginTop: 2,
    marginBottom: Spacing.md,
  },
  heroSearch: {
    borderColor: 'transparent',
  },
  heroStatsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  heroStatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  heroStatText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12,
    color: 'rgba(255,255,255,0.88)',
  },
  heroCoinPill: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(253, 175, 40, 0.18)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  heroCoinText: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 11.5,
    color: Colors.lightYellow,
  },
  quickGrid: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  quickCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...Shadows.card,
  },
  quickIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontFamily: FontFamily.headingBold,
    fontSize: 12.5,
    color: Colors.deepTeal,
    textAlign: 'center',
  },
  listCta: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
    backgroundColor: Colors.lightGreen,
    borderWidth: 1,
    borderColor: '#CBEBD9',
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  listCtaIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listCtaTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 15,
    color: Colors.deepTeal,
  },
  listCtaSub: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 16,
  },
  listCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: Radius.md,
  },
  listCtaBtnText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12.5,
    color: Colors.white,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 17,
    color: Colors.deepTeal,
  },
  countPill: {
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.pill,
  },
  countText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 11,
    color: Colors.textSecondary,
  },
  seeAll: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    color: Colors.secondary,
  },
  horizontalList: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
});
