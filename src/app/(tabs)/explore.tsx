import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { MobileShell } from '@/components/Layout';
import { AppTextInput, SearchBar } from '@/components/Inputs';
import { CategoryCard, ProductCard } from '@/components/ProductCard';
import { EmptyState } from '@/components/Feedback';
import { PrimaryButton } from '@/components/Buttons';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';
import type { ExchangeType, ProductCondition } from '@/types/models';

const EXCHANGE_FILTERS: {
  key: ExchangeType | 'all';
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: 'all', label: 'All', icon: 'apps-outline' },
  { key: 'sell', label: 'Buy / Sell', icon: 'pricetag-outline' },
  { key: 'lend', label: 'Borrow', icon: 'time-outline' },
  { key: 'swap', label: 'Swap', icon: 'repeat-outline' },
  { key: 'free', label: 'Free', icon: 'gift-outline' },
  { key: 'wanted', label: 'Wanted', icon: 'help-circle-outline' },
];

const SORT_OPTIONS = [
  { key: 'newest', label: 'Newest first' },
  { key: 'price_asc', label: 'Price: Low to High' },
  { key: 'price_desc', label: 'Price: High to Low' },
] as const;

const CONDITIONS: { key: ProductCondition | 'all'; label: string }[] = [
  { key: 'all', label: 'Any condition' },
  { key: 'new', label: 'New' },
  { key: 'like_new', label: 'Like new' },
  { key: 'good', label: 'Good' },
  { key: 'fair', label: 'Fair' },
];

export default function ExploreScreen() {
  const params = useLocalSearchParams<{ type?: string; categoryId?: string }>();
  const user = useCurrentUser();
  const listings = useAppStore((s) => s.listings);
  const allCategories = useAppStore((s) => s.categories);
  const categories = useMemo(
    () => allCategories.filter((c) => c.isActive),
    [allCategories]
  );
  const savedIdsMap = useAppStore((s) => s.savedIds);
  const recentSearches = useAppStore((s) => s.recentSearches);
  const savedSearches = useAppStore((s) => s.savedSearches);
  const blockedMap = useAppStore((s) => s.blockedUserIds);
  const toggleSaveListing = useAppStore((s) => s.toggleSaveListing);
  const addRecentSearch = useAppStore((s) => s.addRecentSearch);
  const saveSearch = useAppStore((s) => s.saveSearch);

  const [query, setQuery] = useState('');
  const [exchangeFilter, setExchangeFilter] = useState<ExchangeType | 'all'>(
    (params.type as ExchangeType) || 'all'
  );
  const [categoryFilter, setCategoryFilter] = useState<string>(
    params.categoryId || 'all'
  );
  const [conditionFilter, setConditionFilter] = useState<ProductCondition | 'all'>('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [availableOnly, setAvailableOnly] = useState(true);
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [showSort, setShowSort] = useState(false);

  const savedIds = useMemo(
    () => (user ? savedIdsMap[user.id] ?? [] : []),
    [user, savedIdsMap]
  );
  const blockedIds = useMemo(
    () => (user ? blockedMap[user.id] ?? [] : []),
    [user, blockedMap]
  );

  const activeFilterCount =
    (exchangeFilter !== 'all' ? 1 : 0) +
    (categoryFilter !== 'all' ? 1 : 0) +
    (conditionFilter !== 'all' ? 1 : 0) +
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const minP = minPrice ? Number(minPrice) : null;
    const maxP = maxPrice ? Number(maxPrice) : null;

    let res = listings.filter((l) => {
      if (l.status === 'removed' || l.status === 'draft') return false;
      if (blockedIds.includes(l.ownerId)) return false;
      if (availableOnly && l.status !== 'active') return false;
      if (exchangeFilter !== 'all' && l.exchangeType !== exchangeFilter) return false;
      if (categoryFilter !== 'all' && l.categoryId !== categoryFilter) return false;
      if (conditionFilter !== 'all' && l.condition !== conditionFilter) return false;
      if (minP !== null && !Number.isNaN(minP) && (l.price ?? 0) < minP) return false;
      if (maxP !== null && !Number.isNaN(maxP) && (l.price ?? 0) > maxP) return false;
      if (q) {
        const hay = `${l.title} ${l.description} ${l.categoryName} ${l.collegeName} ${l.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'newest') {
      res = [...res].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } else if (sortBy === 'price_asc') {
      res = [...res].sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    } else if (sortBy === 'price_desc') {
      res = [...res].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    }
    return res;
  }, [
    listings,
    blockedIds,
    availableOnly,
    exchangeFilter,
    categoryFilter,
    conditionFilter,
    minPrice,
    maxPrice,
    query,
    sortBy,
  ]);

  const clearAllFilters = () => {
    setQuery('');
    setExchangeFilter('all');
    setCategoryFilter('all');
    setConditionFilter('all');
    setMinPrice('');
    setMaxPrice('');
    setAvailableOnly(true);
    setSortBy('newest');
  };

  return (
    <MobileShell edges={['top']}>
      {/* Deep Teal Discovery Header */}
      <View style={styles.headerBanner}>
        <View style={styles.headerTopRow}>
          <View>
            <Text style={styles.headerTitle}>Explore Campus</Text>
            <Text style={styles.headerSub}>
              {filtered.length} {filtered.length === 1 ? 'item' : 'items'} matching your filters
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable onPress={() => setShowSort(true)} style={styles.headerBtn}>
              <Ionicons name="swap-vertical-outline" size={18} color={Colors.white} />
            </Pressable>
            <Pressable onPress={() => setShowFilters(true)} style={styles.headerBtn}>
              <Ionicons name="options-outline" size={18} color={Colors.white} />
              {activeFilterCount > 0 && (
                <View style={styles.filterBadge}>
                  <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>

        <SearchBar
          value={query}
          onChangeText={setQuery}
          onSubmit={() => addRecentSearch(query)}
          containerStyle={styles.searchBox}
          rightAction={
            query.trim().length > 0 ? (
              <Pressable onPress={() => saveSearch(query)} hitSlop={8}>
                <Ionicons name="bookmark-outline" size={18} color={Colors.secondary} />
              </Pressable>
            ) : null
          }
        />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Recent & Saved searches */}
        {(recentSearches.length > 0 || savedSearches.length > 0) && !query && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {recentSearches.map((item) => (
              <Pressable
                key={item}
                onPress={() => setQuery(item)}
                style={styles.recentChip}
              >
                <Ionicons name="time-outline" size={13} color={Colors.textSecondary} />
                <Text style={styles.recentChipText}>{item}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        {/* Exchange type chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {EXCHANGE_FILTERS.map((f) => {
            const active = exchangeFilter === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setExchangeFilter(f.key)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Ionicons
                  name={f.icon}
                  size={14}
                  color={active ? Colors.white : Colors.textSecondary}
                />
                <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Categories */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catsRow}
        >
          <CategoryCard
            category={{ id: 'all', name: 'All', slug: 'all', icon: 'apps-outline', isActive: true }}
            selected={categoryFilter === 'all'}
            onPress={() => setCategoryFilter('all')}
          />
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              selected={categoryFilter === cat.id}
              onPress={() => setCategoryFilter(cat.id)}
            />
          ))}
        </ScrollView>

        {/* Active filter reset bar */}
        {(activeFilterCount > 0 || query.length > 0) && (
          <View style={styles.activeBar}>
            <Text style={styles.activeBarText}>
              Showing {filtered.length} results
            </Text>
            <Pressable onPress={clearAllFilters}>
              <Text style={styles.clearLink}>Clear all</Text>
            </Pressable>
          </View>
        )}

        {/* Results Grid */}
        {filtered.length === 0 ? (
          <EmptyState
            icon="search-outline"
            title="No matching listings"
            message="Try adjusting your filters or clearing your search to explore more campus items."
            actionLabel="Clear filters"
            onAction={clearAllFilters}
          />
        ) : (
          <View style={styles.grid}>
            {filtered.map((item) => (
              <View key={item.id} style={styles.gridItem}>
                <ProductCard
                  listing={item}
                  isSaved={savedIds.includes(item.id)}
                  onToggleSave={() => toggleSaveListing(item.id)}
                  onPress={() => router.push(`/listing/${item.id}`)}
                />
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Filter Modal */}
      <Modal visible={showFilters} transparent animationType="slide" onRequestClose={() => setShowFilters(false)}>
        <View style={styles.sheetBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Filter Listings</Text>
              <Pressable onPress={() => setShowFilters(false)}>
                <Ionicons name="close" size={22} color={Colors.deepTeal} />
              </Pressable>
            </View>

            <View style={{ flexDirection: 'row', gap: Spacing.md }}>
              <AppTextInput
                label="Min price (₹)"
                placeholder="0"
                keyboardType="numeric"
                value={minPrice}
                onChangeText={setMinPrice}
                containerStyle={{ flex: 1 }}
              />
              <AppTextInput
                label="Max price (₹)"
                placeholder="5000"
                keyboardType="numeric"
                value={maxPrice}
                onChangeText={setMaxPrice}
                containerStyle={{ flex: 1 }}
              />
            </View>

            <Text style={styles.sheetLabel}>Condition</Text>
            <View style={styles.sheetChips}>
              {CONDITIONS.map((c) => {
                const active = conditionFilter === c.key;
                return (
                  <Pressable
                    key={c.key}
                    onPress={() => setConditionFilter(c.key)}
                    style={[styles.filterChip, active && styles.filterChipActive]}
                  >
                    <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                      {c.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={() => setAvailableOnly((v) => !v)}
              style={styles.toggleRow}
            >
              <Text style={styles.toggleLabel}>Available listings only</Text>
              <Ionicons
                name={availableOnly ? 'checkbox' : 'square-outline'}
                size={22}
                color={availableOnly ? Colors.primary : Colors.textSecondary}
              />
            </Pressable>

            <View style={{ flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.lg }}>
              <PrimaryButton
                title="Reset"
                variant="outline"
                onPress={() => {
                  clearAllFilters();
                  setShowFilters(false);
                }}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Apply filters"
                onPress={() => setShowFilters(false)}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Sort Modal */}
      <Modal visible={showSort} transparent animationType="slide" onRequestClose={() => setShowSort(false)}>
        <View style={styles.sheetBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Sort by</Text>
              <Pressable onPress={() => setShowSort(false)}>
                <Ionicons name="close" size={22} color={Colors.deepTeal} />
              </Pressable>
            </View>
            {SORT_OPTIONS.map((opt) => (
              <Pressable
                key={opt.key}
                onPress={() => {
                  setSortBy(opt.key);
                  setShowSort(false);
                }}
                style={styles.sortRow}
              >
                <Text style={styles.sortLabel}>{opt.label}</Text>
                {sortBy === opt.key && (
                  <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                )}
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  headerBanner: {
    backgroundColor: Colors.deepTeal,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 21,
    color: Colors.white,
  },
  headerSub: {
    fontFamily: FontFamily.body,
    fontSize: 12.5,
    color: 'rgba(255,255,255,0.78)',
    marginTop: 1,
  },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  filterBadgeText: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 10,
    color: Colors.deepTeal,
  },
  searchBox: {
    borderColor: 'transparent',
  },
  scroll: {
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  chipsRow: {
    paddingHorizontal: Spacing.lg,
    gap: 8,
    paddingBottom: Spacing.md,
  },
  recentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  recentChipText: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    ...Shadows.card,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  filterChipTextActive: {
    color: Colors.white,
    fontFamily: FontFamily.bodySemiBold,
  },
  catsRow: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  activeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  activeBarText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  clearLink: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12.5,
    color: Colors.secondary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  gridItem: {
    width: '48%',
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  sheetTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 18,
    color: Colors.deepTeal,
  },
  sheetLabel: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  sheetChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.lg,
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
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sortLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 15,
    color: Colors.textPrimary,
  },
});
