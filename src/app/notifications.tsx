import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, MobileShell } from '@/components/Layout';
import { NotificationItem } from '@/components/ExchangeWidgets';
import { EmptyState } from '@/components/Feedback';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

type NotifFilter = 'all' | 'unread' | 'messages' | 'offers';

const FILTERS: { key: NotifFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'messages', label: 'Messages' },
  { key: 'offers', label: 'Offers & Exchanges' },
];

export default function NotificationsScreen() {
  const user = useCurrentUser();
  const notifications = useAppStore((s) => s.notifications);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);

  const [filter, setFilter] = useState<NotifFilter>('all');

  const myNotifs = useMemo(
    () => notifications.filter((n) => n.userId === user?.id),
    [notifications, user]
  );

  const unreadCount = useMemo(
    () => myNotifs.filter((n) => !n.isRead).length,
    [myNotifs]
  );

  const filteredNotifs = useMemo(() => {
    if (filter === 'unread') return myNotifs.filter((n) => !n.isRead);
    if (filter === 'messages') return myNotifs.filter((n) => n.type === 'message');
    if (filter === 'offers') {
      return myNotifs.filter(
        (n) =>
          n.type.includes('offer') ||
          n.type.includes('exchange') ||
          n.type.includes('borrow') ||
          n.type.includes('swap') ||
          n.type.includes('giveaway')
      );
    }
    return myNotifs;
  }, [myNotifs, filter]);

  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
        showBack
        rightAction={
          unreadCount > 0 ? (
            <Pressable onPress={markAllNotificationsRead} style={styles.markAllPill}>
              <Ionicons name="checkmark-done" size={14} color={Colors.primaryDark} />
              <Text style={styles.markAll}>Mark all read</Text>
            </Pressable>
          ) : null
        }
      />

      {/* Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={styles.filterContent}
      >
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>
                {f.label}
                {f.key === 'unread' && unreadCount > 0 ? ` (${unreadCount})` : ''}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {filteredNotifs.length === 0 ? (
          <EmptyState
            icon="notifications-off-outline"
            title="You're all caught up!"
            message={
              filter === 'all'
                ? 'Notifications about messages, offers, and exchanges will appear here.'
                : 'No notifications in this category right now.'
            }
          />
        ) : (
          filteredNotifs.map((item) => (
            <NotificationItem
              key={item.id}
              item={item}
              onPress={() => {
                markNotificationRead(item.id);
                if (item.relatedRoute) {
                  router.push(item.relatedRoute as never);
                }
              }}
            />
          ))
        )}
      </ScrollView>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  markAllPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.lightGreen,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  markAll: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12,
    color: Colors.primaryDark,
  },
  filterBar: {
    maxHeight: 54,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  filterContent: {
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceMuted,
  },
  filterChipActive: {
    backgroundColor: Colors.deepTeal,
    ...Shadows.card,
  },
  filterText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  filterTextActive: {
    fontFamily: FontFamily.bodySemiBold,
    color: Colors.white,
  },
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
});
