import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, MobileShell } from '@/components/Layout';
import { ExchangeTypeBadge, UserAvatar, VerificationBadge } from '@/components/Badges';
import { MessageBubble, OfferCard } from '@/components/ExchangeWidgets';
import { ConfirmationDialog, EmptyState } from '@/components/Feedback';
import { AppTextInput } from '@/components/Inputs';
import { PrimaryButton } from '@/components/Buttons';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

export default function ChatDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useCurrentUser();
  const conversations = useAppStore((s) => s.conversations);
  const messages = useAppStore((s) => s.messages);
  const offers = useAppStore((s) => s.offers);
  const exchanges = useAppStore((s) => s.exchanges);
  const blockedMap = useAppStore((s) => s.blockedUserIds);
  const sendMessage = useAppStore((s) => s.sendMessage);
  const markConversationRead = useAppStore((s) => s.markConversationRead);
  const archiveConversation = useAppStore((s) => s.archiveConversation);
  const respondToOffer = useAppStore((s) => s.respondToOffer);
  const blockUser = useAppStore((s) => s.blockUser);
  const reportContent = useAppStore((s) => s.reportContent);

  const conv = conversations.find((c) => c.id === id);
  const [text, setText] = useState('');
  const [counterOfferId, setCounterOfferId] = useState<string | null>(null);
  const [counterPrice, setCounterPrice] = useState('');
  const [showBlockConfirm, setShowBlockConfirm] = useState(false);

  useEffect(() => {
    if (conv?.id) {
      markConversationRead(conv.id);
    }
  }, [conv?.id, markConversationRead]);

  const chatMessages = useMemo(
    () => messages.filter((m) => m.conversationId === id),
    [messages, id]
  );

  const chatOffers = useMemo(
    () => offers.filter((o) => o.conversationId === id),
    [offers, id]
  );

  const activeExchange = useMemo(
    () =>
      exchanges.find(
        (e) =>
          e.listingId === conv?.listingId &&
          (e.initiatorId === user?.id || e.ownerId === user?.id)
      ),
    [exchanges, conv, user]
  );

  if (!conv || !user) {
    return (
      <MobileShell edges={['top', 'bottom']}>
        <AppHeader title="Chat" showBack />
        <EmptyState title="Conversation not found" message="This chat is unavailable." />
      </MobileShell>
    );
  }

  const isBlocked = (blockedMap[user.id] ?? []).includes(conv.otherUserId);

  const handleSend = () => {
    if (!text.trim() || isBlocked) return;
    sendMessage(conv.id, text);
    setText('');
  };

  return (
    <MobileShell edges={['top', 'bottom']}>
      {/* Custom Rich Chat Header */}
      <View style={styles.chatHeader}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backBtn}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={20} color={Colors.deepTeal} />
        </Pressable>

        <Pressable
          onPress={() => router.push(`/user/${conv.otherUserId}`)}
          style={styles.peerRow}
        >
          <UserAvatar
            uri={conv.otherUserAvatar}
            name={conv.otherUserName}
            size={38}
          />
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Text style={styles.peerName} numberOfLines={1}>
                {conv.otherUserName}
              </Text>
              <VerificationBadge status={conv.otherUserVerified} compact />
            </View>
            <Text style={styles.peerSub}>Campus student</Text>
          </View>
        </Pressable>

        <View style={styles.headerActions}>
          <Pressable
            onPress={() => {
              archiveConversation(conv.id);
              router.back();
            }}
            style={styles.actionIconBtn}
          >
            <Ionicons name="archive-outline" size={18} color={Colors.textSecondary} />
          </Pressable>
          <Pressable
            onPress={() => {
              reportContent({
                targetType: 'user',
                targetId: conv.otherUserId,
                targetTitle: conv.otherUserName,
                reason: 'Reported from chat',
              });
            }}
            style={styles.actionIconBtn}
          >
            <Ionicons name="flag-outline" size={18} color={Colors.textSecondary} />
          </Pressable>
          <Pressable
            onPress={() => setShowBlockConfirm(true)}
            style={styles.actionIconBtn}
          >
            <Ionicons name="ban-outline" size={18} color={Colors.error} />
          </Pressable>
        </View>
      </View>

      {/* Elevated Listing Context Card */}
      <Pressable
        onPress={() => router.push(`/listing/${conv.listingId}`)}
        style={styles.listingCard}
      >
        {conv.listingImage ? (
          <Image source={{ uri: conv.listingImage }} style={styles.listingThumb} />
        ) : null}
        <View style={{ flex: 1, gap: 3 }}>
          <ExchangeTypeBadge type={conv.listingExchangeType} />
          <Text style={styles.bannerTitle} numberOfLines={1}>
            {conv.listingTitle}
          </Text>
        </View>
        <View style={styles.viewPill}>
          <Text style={styles.bannerLink}>View →</Text>
        </View>
      </Pressable>

      {activeExchange && (
        <Pressable
          onPress={() => router.push(`/exchange/${activeExchange.id}`)}
          style={styles.exchangeBanner}
        >
          <Ionicons name="swap-horizontal" size={16} color={Colors.primaryDark} />
          <Text style={styles.exchangeBannerText}>
            Exchange active ({activeExchange.status.replace(/_/g, ' ')}) — Manage handover →
          </Text>
        </Pressable>
      )}

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.messagesScroll}>
          <View style={styles.safetyNotice}>
            <Ionicons name="shield-checkmark-outline" size={16} color={Colors.secondaryDark} />
            <Text style={styles.safetyNoticeText}>
              Keep payments & meetups safe: meet in public campus spots and never share OTPs or bank credentials.
            </Text>
          </View>

          {chatOffers.map((off) => (
            <OfferCard
              key={off.id}
              offer={off}
              currentUserId={user.id}
              onAccept={() => {
                const res = respondToOffer(off.id, 'accepted');
                if (res?.exchangeId) {
                  router.push(`/exchange/confirm/${res.exchangeId}`);
                }
              }}
              onReject={() => respondToOffer(off.id, 'rejected')}
              onWithdraw={() => respondToOffer(off.id, 'withdrawn')}
              onCounter={() => {
                setCounterOfferId(off.id);
                setCounterPrice(String(off.offeredPrice ?? ''));
              }}
            />
          ))}

          {chatMessages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isMine={msg.senderId === user.id}
            />
          ))}
        </ScrollView>

        {isBlocked ? (
          <View style={styles.blockedBar}>
            <Text style={styles.blockedText}>
              You blocked this user. Unblock in Settings → Privacy to message again.
            </Text>
          </View>
        ) : (
          <View style={styles.inputBar}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Write a message..."
              placeholderTextColor={Colors.textMuted}
              style={styles.textInput}
              onSubmitEditing={handleSend}
              returnKeyType="send"
            />
            <Pressable
              onPress={handleSend}
              style={[styles.sendBtn, !text.trim() && { opacity: 0.55 }]}
            >
              <Ionicons name="send" size={17} color={Colors.white} />
            </Pressable>
          </View>
        )}
      </KeyboardAvoidingView>

      {/* Counteroffer Modal */}
      <Modal
        visible={Boolean(counterOfferId)}
        transparent
        animationType="fade"
        onRequestClose={() => setCounterOfferId(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Send counteroffer</Text>
            <AppTextInput
              label="Proposed price (₹)"
              keyboardType="numeric"
              value={counterPrice}
              onChangeText={setCounterPrice}
            />
            <View style={{ flexDirection: 'row', gap: Spacing.md }}>
              <PrimaryButton
                title="Cancel"
                variant="outline"
                onPress={() => setCounterOfferId(null)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Send counter"
                onPress={() => {
                  if (counterOfferId && counterPrice) {
                    respondToOffer(counterOfferId, 'countered', Number(counterPrice));
                  }
                  setCounterOfferId(null);
                }}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmationDialog
        visible={showBlockConfirm}
        title={`Block ${conv.otherUserName}?`}
        message="They will no longer be able to send you messages or see your new listings."
        confirmLabel="Block user"
        destructive
        onCancel={() => setShowBlockConfirm(false)}
        onConfirm={() => {
          blockUser(conv.otherUserId);
          setShowBlockConfirm(false);
        }}
      />
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  peerRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  peerName: {
    fontFamily: FontFamily.headingBold,
    fontSize: 15,
    color: Colors.deepTeal,
    flexShrink: 1,
  },
  peerSub: {
    fontFamily: FontFamily.body,
    fontSize: 11.5,
    color: Colors.textSecondary,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 6,
  },
  actionIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.sm,
    padding: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  listingThumb: {
    width: 44,
    height: 44,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceMuted,
  },
  bannerTitle: {
    fontFamily: FontFamily.headingSemiBold,
    fontSize: 13.5,
    color: Colors.deepTeal,
  },
  viewPill: {
    backgroundColor: Colors.lightBlue,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  bannerLink: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12,
    color: Colors.secondaryDark,
  },
  exchangeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.sm,
    backgroundColor: Colors.lightGreen,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: '#CBEBD9',
  },
  exchangeBannerText: {
    flex: 1,
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12.5,
    color: Colors.primaryDark,
  },
  messagesScroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  safetyNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: Colors.lightBlue,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
  },
  safetyNoticeText: {
    flex: 1,
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.secondaryDark,
    lineHeight: 17,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  textInput: {
    flex: 1,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockedBar: {
    padding: Spacing.md,
    backgroundColor: Colors.lightRed,
    alignItems: 'center',
  },
  blockedText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12.5,
    color: Colors.error,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  modalTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 18,
    color: Colors.deepTeal,
  },
});
