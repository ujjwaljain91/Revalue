import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AppHeader, MobileShell } from '@/components/Layout';
import { CompactProductCard } from '@/components/ProductCard';
import { EmptyState } from '@/components/Feedback';
import { PrimaryButton } from '@/components/Buttons';
import { Colors, FontFamily, Radius, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

const TABS = [
  { key: 'listings', label: 'My Listings' },
  { key: 'requests', label: 'Requests' },
  { key: 'sales', label: 'My Sales' },
  { key: 'borrowed', label: 'Borrowed' },
  { key: 'lent', label: 'Lent' },
  { key: 'swaps', label: 'My Swaps' },
  { key: 'donations', label: 'Donations' },
  { key: 'saved', label: 'Saved Items' },
] as const;

type ActivityTab = (typeof TABS)[number]['key'];

export default function ActivityScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const user = useCurrentUser();
  const listings = useAppStore((s) => s.listings);
  const offers = useAppStore((s) => s.offers);
  const exchanges = useAppStore((s) => s.exchanges);
  const savedMap = useAppStore((s) => s.savedIds);
  const repostListing = useAppStore((s) => s.repostListing);

  const [tab, setTab] = useState<ActivityTab>(
    (params.tab as ActivityTab) || 'listings'
  );

  const myId = user?.id ?? '';
  const savedIds = useMemo(
    () => savedMap[myId] ?? [],
    [savedMap, myId]
  );

  const myListings = useMemo(
    () => listings.filter((l) => l.ownerId === myId && l.status !== 'removed'),
    [listings, myId]
  );

  const myRequests = useMemo(
    () => offers.filter((o) => o.senderId === myId),
    [offers, myId]
  );

  const mySales = useMemo(
    () => exchanges.filter((e) => e.ownerId === myId && e.exchangeType === 'sell'),
    [exchanges, myId]
  );

  const borrowed = useMemo(
    () => exchanges.filter((e) => e.initiatorId === myId && e.exchangeType === 'lend'),
    [exchanges, myId]
  );

  const lent = useMemo(
    () => exchanges.filter((e) => e.ownerId === myId && e.exchangeType === 'lend'),
    [exchanges, myId]
  );

  const swaps = useMemo(
    () =>
      exchanges.filter(
        (e) =>
          (e.initiatorId === myId || e.ownerId === myId) &&
          e.exchangeType === 'swap'
      ),
    [exchanges, myId]
  );

  const donations = useMemo(
    () =>
      exchanges.filter(
        (e) =>
          (e.initiatorId === myId || e.ownerId === myId) &&
          e.exchangeType === 'free'
      ),
    [exchanges, myId]
  );

  const savedListings = useMemo(
    () => listings.filter((l) => savedIds.includes(l.id) && l.status !== 'removed'),
    [listings, savedIds]
  );

  const renderExchangeList = (items: typeof exchanges, emptyMsg: string) => {
    if (items.length === 0) {
      return (
        <EmptyState
          icon="swap-horizontal-outline"
          title="Nothing here yet"
          message={emptyMsg}
        />
      );
    }
    return (
      <View style={styles.list}>
        {items.map((exc) => (
          <Pressable
            key={exc.id}
            onPress={() => router.push(`/exchange/${exc.id}`)}
            style={styles.card}
          >
            <View style={styles.cardRow}>
              <Text style={styles.cardTitle} numberOfLines={1}>
                {exc.listingTitle}
              </Text>
              <View style={styles.statusPill}>
                <Text style={styles.statusText}>
                  {exc.status.replace(/_/g, ' ').toUpperCase()}
                </Text>
              </View>
            </View>
            <Text style={styles.cardSub}>{exc.agreedTerms}</Text>
            <Text style={styles.cardMeta}>Pickup: {exc.pickupLocation}</Text>
          </Pressable>
        ))}
      </View>
    );
  };

  return (
    <MobileShell edges={['top']}>
      <AppHeader
        title="My Activity"
        rightAction={
          <Pressable onPress={() => router.push('/inbox')}>
            <Text style={styles.inboxLink}>Inbox</Text>
          </Pressable>
        }
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsBar}
        contentContainerStyle={styles.tabsContent}
      >
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <Pressable
              key={t.key}
              onPress={() => setTab(t.key)}
              style={[styles.tabChip, active && styles.tabChipActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.scroll}>
        {tab === 'listings' &&
          (myListings.length === 0 ? (
            <EmptyState
              title="No listings yet"
              message="Nothing here yet. Share your unused items with your campus."
              actionLabel="List an item"
              onAction={() => router.push('/(tabs)/sell')}
            />
          ) : (
            <View style={styles.list}>
              {myListings.map((l) => (
                <View key={l.id} style={styles.listingItemWrap}>
                  <CompactProductCard
                    listing={l}
                    onPress={() => router.push(`/listing/${l.id}`)}
                  />
                  <View style={styles.listingActions}>
                    <Text style={styles.statusLabel}>Status: {l.status}</Text>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <PrimaryButton
                        title="Edit"
                        size="sm"
                        variant="outline"
                        onPress={() => router.push(`/listing/edit/${l.id}`)}
                      />
                      {l.status !== 'active' && (
                        <PrimaryButton
                          title="Repost"
                          size="sm"
                          variant="secondary"
                          onPress={() => repostListing(l.id)}
                        />
                      )}
                    </View>
                  </View>
                </View>
              ))}
            </View>
          ))}

        {tab === 'requests' &&
          (myRequests.length === 0 ? (
            <EmptyState
              title="No requests yet"
              message="Your sent offers, borrow requests, and swap proposals will appear here."
            />
          ) : (
            <View style={styles.list}>
              {myRequests.map((off) => (
                <Pressable
                  key={off.id}
                  onPress={() => router.push(`/chat/${off.conversationId}`)}
                  style={styles.card}
                >
                  <View style={styles.cardRow}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {off.listingTitle}
                    </Text>
                    <View style={styles.statusPill}>
                      <Text style={styles.statusText}>{off.status.toUpperCase()}</Text>
                    </View>
                  </View>
                  <Text style={styles.cardSub}>
                    To: {off.receiverName} · {off.exchangeType.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>
          ))}

        {tab === 'sales' &&
          renderExchangeList(mySales, 'Your completed and active sales will appear here.')}
        {tab === 'borrowed' &&
          renderExchangeList(borrowed, 'Items you borrow from other students will appear here.')}
        {tab === 'lent' &&
          renderExchangeList(lent, 'Items you lend to other students will appear here.')}
        {tab === 'swaps' &&
          renderExchangeList(swaps, 'Your item swaps will appear here.')}
        {tab === 'donations' &&
          renderExchangeList(donations, 'Items you give away or receive for free will appear here.')}

        {tab === 'saved' &&
          (savedListings.length === 0 ? (
            <EmptyState
              icon="heart-outline"
              title="No saved items"
              message="Save items you like and find them here later."
              actionLabel="Explore items"
              onAction={() => router.push('/(tabs)/explore')}
            />
          ) : (
            <View style={styles.list}>
              {savedListings.map((l) => (
                <CompactProductCard
                  key={l.id}
                  listing={l}
                  onPress={() => router.push(`/listing/${l.id}`)}
                />
              ))}
            </View>
          ))}
      </ScrollView>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  inboxLink: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 14,
    color: Colors.secondary,
  },
  tabsBar: {
    maxHeight: 52,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tabsContent: {
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    gap: 8,
  },
  tabChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceMuted,
  },
  tabChipActive: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: Colors.white,
    fontFamily: FontFamily.bodySemiBold,
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  list: {
    gap: Spacing.md,
  },
  listingItemWrap: {
    gap: 6,
  },
  listingActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  statusLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: 4,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontFamily: FontFamily.headingSemiBold,
    fontSize: 15,
    color: Colors.deepTeal,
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
  cardSub: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  cardMeta: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
