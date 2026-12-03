import React, { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, MobileShell } from '@/components/Layout';
import { ExchangeTypeBadge, UserAvatar, VerificationBadge } from '@/components/Badges';
import { EmptyState } from '@/components/Feedback';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

export default function InboxScreen() {
  const user = useCurrentUser();
  const conversations = useAppStore((s) => s.conversations);
  const [showArchived, setShowArchived] = useState(false);

  const visibleConversations = useMemo(() => {
    const myId = user?.id ?? '';
    return conversations
      .filter((c) => c.participantIds.includes(myId))
      .filter((c) => (showArchived ? Boolean(c.isArchived) : !c.isArchived))
      .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
  }, [conversations, user, showArchived]);

  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader
        title="Messages"
        subtitle={`${visibleConversations.length} ${showArchived ? 'archived' : 'active'} chats`}
        showBack
      />

      {/* Segmented Control */}
      <View style={styles.segmentWrap}>
        <Pressable
          onPress={() => setShowArchived(false)}
          style={[styles.segmentBtn, !showArchived && styles.segmentBtnActive]}
        >
          <Text style={[styles.segmentText, !showArchived && styles.segmentTextActive]}>
            Active
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setShowArchived(true)}
          style={[styles.segmentBtn, showArchived && styles.segmentBtnActive]}
        >
          <Text style={[styles.segmentText, showArchived && styles.segmentTextActive]}>
            Archived
          </Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {visibleConversations.length === 0 ? (
          <EmptyState
            icon="chatbubbles-outline"
            title={showArchived ? 'No archived chats' : 'No messages yet'}
            message="Your conversations will appear here."
          />
        ) : (
          visibleConversations.map((conv) => {
            const timeStr = new Date(conv.lastMessageAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });
            return (
              <Pressable
                key={conv.id}
                onPress={() => router.push(`/chat/${conv.id}`)}
                style={({ pressed }) => [
                  styles.card,
                  conv.unreadCount > 0 && styles.cardUnread,
                  pressed && { opacity: 0.92 },
                ]}
              >
                <View style={styles.avatarWrap}>
                  <UserAvatar
                    uri={conv.otherUserAvatar}
                    name={conv.otherUserName}
                    size={50}
                  />
                  {conv.unreadCount > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadText}>{conv.unreadCount}</Text>
                    </View>
                  )}
                </View>

                <View style={styles.rowCenter}>
                  <View style={styles.nameRow}>
                    <Text style={styles.name} numberOfLines={1}>
                      {conv.otherUserName}
                    </Text>
                    <VerificationBadge status={conv.otherUserVerified} compact />
                    <Text style={styles.timeText}>{timeStr}</Text>
                  </View>

                  <View style={styles.listingMetaRow}>
                    <ExchangeTypeBadge type={conv.listingExchangeType} />
                    <Text style={styles.listingTitle} numberOfLines={1}>
                      {conv.listingTitle}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.lastMsg,
                      conv.unreadCount > 0 && styles.lastMsgUnread,
                    ]}
                    numberOfLines={1}
                  >
                    {conv.lastMessage}
                  </Text>
                </View>

                <View style={styles.rowRight}>
                  {conv.listingImage ? (
                    <Image
                      source={{ uri: conv.listingImage }}
                      style={styles.thumb}
                    />
                  ) : (
                    <View style={styles.thumbPlaceholder}>
                      <Ionicons name="cube-outline" size={20} color={Colors.textMuted} />
                    </View>
                  )}
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  segmentWrap: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.pill,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: Colors.surface,
    ...Shadows.card,
  },
  segmentText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  segmentTextActive: {
    fontFamily: FontFamily.bodySemiBold,
    color: Colors.deepTeal,
  },
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  cardUnread: {
    borderColor: '#CBEBD9',
    backgroundColor: '#FAFEFC',
  },
  avatarWrap: {
    position: 'relative',
  },
  unreadBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  unreadText: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 10,
    color: Colors.white,
  },
  rowCenter: {
    flex: 1,
    gap: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  name: {
    fontFamily: FontFamily.headingBold,
    fontSize: 14.5,
    color: Colors.deepTeal,
    flexShrink: 1,
  },
  timeText: {
    marginLeft: 'auto',
    fontFamily: FontFamily.body,
    fontSize: 11,
    color: Colors.textMuted,
  },
  listingMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  listingTitle: {
    flex: 1,
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12,
    color: Colors.primaryDark,
  },
  lastMsg: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  lastMsgUnread: {
    fontFamily: FontFamily.bodySemiBold,
    color: Colors.textPrimary,
  },
  rowRight: {
    alignItems: 'flex-end',
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceMuted,
  },
  thumbPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
