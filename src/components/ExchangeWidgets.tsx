import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily, Radius, Spacing } from '@/theme/tokens';
import type {
  AppNotification,
  ExchangeStatus,
  Message,
  Offer,
  Review,
} from '@/types/models';
import { PrimaryButton } from './Buttons';
import { RatingStars, UserAvatar } from './Badges';

const EXCHANGE_STEPS: { key: ExchangeStatus; label: string }[] = [
  { key: 'request_created', label: 'Request created' },
  { key: 'agreement_accepted', label: 'Agreement accepted' },
  { key: 'exchange_scheduled', label: 'Exchange scheduled' },
  { key: 'awaiting_handover', label: 'Awaiting handover' },
  { key: 'completed', label: 'Completed' },
];

export function StatusTimeline({ status }: { status: ExchangeStatus }) {
  if (status === 'cancelled' || status === 'disputed') {
    return (
      <View style={styles.cancelledBanner}>
        <Ionicons name="close-circle" size={18} color={Colors.error} />
        <Text style={styles.cancelledText}>
          Exchange {status === 'cancelled' ? 'Cancelled' : 'Disputed'}
        </Text>
      </View>
    );
  }

  const normalized =
    status === 'negotiation'
      ? 'request_created'
      : status === 'in_progress'
      ? 'awaiting_handover'
      : status;
  const activeIdx = Math.max(
    0,
    EXCHANGE_STEPS.findIndex((s) => s.key === normalized)
  );

  return (
    <View style={styles.timeline}>
      {EXCHANGE_STEPS.map((step, idx) => {
        const done = idx <= activeIdx;
        return (
          <View key={step.key} style={styles.timelineRow}>
            <View style={styles.timelineLeft}>
              <View
                style={[
                  styles.timelineDot,
                  done ? styles.timelineDotDone : styles.timelineDotTodo,
                ]}
              >
                {done && (
                  <Ionicons name="checkmark" size={11} color={Colors.white} />
                )}
              </View>
              {idx < EXCHANGE_STEPS.length - 1 && (
                <View
                  style={[
                    styles.timelineLine,
                    idx < activeIdx
                      ? { backgroundColor: Colors.primary }
                      : { backgroundColor: Colors.border },
                  ]}
                />
              )}
            </View>
            <Text
              style={[
                styles.timelineLabel,
                done && {
                  color: Colors.deepTeal,
                  fontFamily: FontFamily.bodySemiBold,
                },
              ]}
            >
              {step.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function OfferCard({
  offer,
  currentUserId,
  onAccept,
  onReject,
  onCounter,
  onWithdraw,
}: {
  offer: Offer;
  currentUserId: string;
  onAccept?: () => void;
  onReject?: () => void;
  onCounter?: () => void;
  onWithdraw?: () => void;
}) {
  const isReceiver = offer.receiverId === currentUserId;
  const isSender = offer.senderId === currentUserId;

  const statusColor =
    offer.status === 'accepted'
      ? Colors.primary
      : offer.status === 'rejected' || offer.status === 'withdrawn'
      ? Colors.error
      : offer.status === 'countered'
      ? Colors.secondary
      : '#9C6300';

  return (
    <View style={styles.offerCard}>
      <View style={styles.offerTop}>
        <Text style={styles.offerTitle}>
          {offer.exchangeType === 'sell'
            ? `Offer: ₹${offer.offeredPrice?.toLocaleString('en-IN') ?? 0}`
            : offer.exchangeType === 'lend'
            ? 'Borrow Request'
            : offer.exchangeType === 'swap'
            ? 'Swap Proposal'
            : 'Giveaway Request'}
        </Text>
        <View
          style={[
            styles.offerStatusPill,
            { backgroundColor: Colors.surfaceMuted },
          ]}
        >
          <Text style={[styles.offerStatusText, { color: statusColor }]}>
            {offer.status.toUpperCase()}
          </Text>
        </View>
      </View>

      {offer.proposedStartDate && offer.proposedReturnDate && (
        <Text style={styles.offerDetail}>
          Dates: {offer.proposedStartDate} → {offer.proposedReturnDate}
        </Text>
      )}
      {offer.offeredListingTitle && (
        <Text style={styles.offerDetail}>
          Offered item: {offer.offeredListingTitle}
        </Text>
      )}
      {offer.message ? (
        <Text style={styles.offerMessage}>&ldquo;{offer.message}&rdquo;</Text>
      ) : null}

      {offer.status === 'pending' && isReceiver && (
        <View style={styles.offerActions}>
          {onAccept && (
            <PrimaryButton
              title="Accept"
              onPress={onAccept}
              size="sm"
              style={{ flex: 1 }}
            />
          )}
          {onCounter && offer.exchangeType === 'sell' && (
            <PrimaryButton
              title="Counter"
              onPress={onCounter}
              size="sm"
              variant="secondary"
              style={{ flex: 1 }}
            />
          )}
          {onReject && (
            <PrimaryButton
              title="Decline"
              onPress={onReject}
              size="sm"
              variant="outline"
              style={{ flex: 1 }}
            />
          )}
        </View>
      )}

      {offer.status === 'pending' && isSender && onWithdraw && (
        <View style={styles.offerActions}>
          <PrimaryButton
            title="Withdraw offer"
            onPress={onWithdraw}
            size="sm"
            variant="outline"
          />
        </View>
      )}
    </View>
  );
}

export function MessageBubble({
  message,
  isMine,
}: {
  message: Message;
  isMine: boolean;
}) {
  if (message.messageType === 'system') {
    return (
      <View style={styles.systemBubble}>
        <Text style={styles.systemText}>{message.content}</Text>
      </View>
    );
  }

  const time = new Date(message.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <View
      style={[
        styles.bubble,
        isMine ? styles.bubbleMine : styles.bubbleOther,
      ]}
    >
      <Text
        style={[
          styles.bubbleText,
          isMine ? { color: Colors.white } : { color: Colors.textPrimary },
        ]}
      >
        {message.content}
      </Text>
      <Text
        style={[
          styles.bubbleTime,
          isMine
            ? { color: 'rgba(255,255,255,0.75)' }
            : { color: Colors.textMuted },
        ]}
      >
        {time}
      </Text>
    </View>
  );
}

export function NotificationItem({
  item,
  onPress,
}: {
  item: AppNotification;
  onPress: () => void;
}) {
  const iconMeta =
    item.type === 'message'
      ? { icon: 'chatbubble-ellipses-outline' as const, bg: Colors.lightGreen, color: Colors.primaryDark }
      : item.type.includes('offer')
      ? { icon: 'pricetag-outline' as const, bg: Colors.lightYellow, color: '#9C6300' }
      : item.type.includes('exchange') || item.type.includes('borrow')
      ? { icon: 'swap-horizontal-outline' as const, bg: Colors.lightBlue, color: Colors.secondaryDark }
      : { icon: 'shield-checkmark-outline' as const, bg: Colors.lightGreen, color: Colors.primary };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.notifCard,
        !item.isRead && styles.notifUnread,
        pressed && { opacity: 0.92 },
      ]}
    >
      <View style={[styles.notifIcon, { backgroundColor: iconMeta.bg }]}>
        <Ionicons name={iconMeta.icon} size={19} color={iconMeta.color} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <View style={styles.notifHeader}>
          <Text style={styles.notifTitle} numberOfLines={1}>
            {item.title}
          </Text>
          {!item.isRead && <View style={styles.unreadDot} />}
        </View>
        <Text style={styles.notifBody} numberOfLines={2}>
          {item.body}
        </Text>
        <View style={styles.notifFooter}>
          <Text style={styles.notifTime}>
            {new Date(item.createdAt).toLocaleDateString()}
          </Text>
          {item.relatedRoute ? (
            <Text style={styles.notifAction}>Open →</Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

export function ReviewCard({ review }: { review: Review }) {
  return (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <UserAvatar uri={review.reviewerAvatar} name={review.reviewerName} size={34} />
        <View style={{ flex: 1 }}>
          <Text style={styles.reviewName}>{review.reviewerName}</Text>
          <Text style={styles.reviewDate}>
            {new Date(review.createdAt).toLocaleDateString()}
          </Text>
        </View>
        <RatingStars rating={review.rating} size={13} />
      </View>
      {review.comment ? (
        <Text style={styles.reviewComment}>{review.comment}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  timeline: {
    gap: 2,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  timelineLeft: {
    alignItems: 'center',
    width: 22,
  },
  timelineDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDotDone: {
    backgroundColor: Colors.primary,
  },
  timelineDotTodo: {
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  timelineLine: {
    width: 2,
    height: 20,
  },
  timelineLabel: {
    fontFamily: FontFamily.body,
    fontSize: 13.5,
    color: Colors.textSecondary,
    paddingTop: 1,
  },
  cancelledBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.lightRed,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  cancelledText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 14,
    color: Colors.error,
  },
  offerCard: {
    backgroundColor: Colors.lightYellow,
    borderWidth: 1,
    borderColor: '#F3D9A6',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginVertical: Spacing.sm,
    gap: 6,
  },
  offerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  offerTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 15,
    color: Colors.deepTeal,
  },
  offerStatusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  offerStatusText: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 10,
  },
  offerDetail: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  offerMessage: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
  offerActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: 6,
  },
  bubble: {
    maxWidth: '78%',
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginVertical: 4,
  },
  bubbleMine: {
    alignSelf: 'flex-end',
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontFamily: FontFamily.body,
    fontSize: 14.5,
    lineHeight: 20,
  },
  bubbleTime: {
    fontFamily: FontFamily.body,
    fontSize: 10.5,
    alignSelf: 'flex-end',
    marginTop: 3,
  },
  systemBubble: {
    alignSelf: 'center',
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radius.pill,
    marginVertical: 8,
  },
  systemText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 11.5,
    color: Colors.textSecondary,
  },
  notifCard: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  notifUnread: {
    backgroundColor: '#FAFEFC',
    borderColor: '#CBEBD9',
  },
  notifIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  notifTitle: {
    flex: 1,
    fontFamily: FontFamily.headingBold,
    fontSize: 14,
    color: Colors.deepTeal,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  notifBody: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  notifFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  notifTime: {
    fontFamily: FontFamily.body,
    fontSize: 11,
    color: Colors.textMuted,
  },
  notifAction: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 11.5,
    color: Colors.secondary,
  },
  reviewCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  reviewName: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13.5,
    color: Colors.textPrimary,
  },
  reviewDate: {
    fontFamily: FontFamily.body,
    fontSize: 11.5,
    color: Colors.textMuted,
  },
  reviewComment: {
    fontFamily: FontFamily.body,
    fontSize: 13.5,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
});
