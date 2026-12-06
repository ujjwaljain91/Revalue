import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, MobileShell } from '@/components/Layout';
import { ReviewCard, StatusTimeline } from '@/components/ExchangeWidgets';
import { ExchangeTypeBadge } from '@/components/Badges';
import { AppTextInput } from '@/components/Inputs';
import { PrimaryButton } from '@/components/Buttons';
import { ConfirmationDialog, EmptyState } from '@/components/Feedback';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

export default function ExchangeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useCurrentUser();
  const exchange = useAppStore((s) => s.exchanges.find((e) => e.id === id));
  const reviews = useAppStore((s) => s.reviews);
  const scheduleExchange = useAppStore((s) => s.scheduleExchange);
  const confirmHandover = useAppStore((s) => s.confirmHandover);
  const updateExchangeStatus = useAppStore((s) => s.updateExchangeStatus);
  const requestBorrowReturn = useAppStore((s) => s.requestBorrowReturn);
  const confirmBorrowReturn = useAppStore((s) => s.confirmBorrowReturn);
  const cancelExchange = useAppStore((s) => s.cancelExchange);
  const submitReview = useAppStore((s) => s.submitReview);

  const [scheduleDate, setScheduleDate] = useState(
    exchange?.scheduledAt || '2026-12-07 17:00'
  );
  const [pickupSpot, setPickupSpot] = useState(exchange?.pickupLocation ?? '');
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  // Inline rating & review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);

  if (!exchange || !user) {
    return (
      <MobileShell edges={['top', 'bottom']}>
        <AppHeader title="Exchange" showBack />
        <EmptyState title="Exchange not found" message="Could not find this exchange record." />
      </MobileShell>
    );
  }

  const isInitiator = exchange.initiatorId === user.id;
  const isOwner = exchange.ownerId === user.id;
  const iConfirmed = isInitiator ? exchange.initiatorConfirmed : exchange.ownerConfirmed;
  const otherName = isInitiator ? exchange.ownerName : exchange.initiatorName;

  const myReview = reviews.find(
    (r) => r.exchangeId === exchange.id && r.reviewerId === user.id
  );

  const handleReview = () => {
    setReviewError(null);
    const res = submitReview(exchange.id, rating, comment);
    if (!res.ok) {
      setReviewError(res.error ?? 'Could not submit review.');
      return;
    }
    setComment('');
  };

  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader
        title="Exchange Management"
        showBack
        rightAction={
          <Pressable
            onPress={() => router.push(`/exchange/confirm/${exchange.id}`)}
            style={styles.receiptPill}
          >
            <Text style={styles.receiptPillText}>Summary</Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Summary Card */}
        <View style={styles.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <ExchangeTypeBadge type={exchange.exchangeType} />
            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>
                {exchange.status.replace(/_/g, ' ').toUpperCase()}
              </Text>
            </View>
          </View>
          <Text style={styles.title}>{exchange.listingTitle}</Text>
          <Text style={styles.terms}>{exchange.agreedTerms}</Text>
          <Text style={styles.meta}>
            {exchange.initiatorName} ↔ {exchange.ownerName}
          </Text>
          <Text style={styles.meta}>Pickup: {exchange.pickupLocation}</Text>
          {exchange.scheduledAt && (
            <Text style={styles.meta}>Scheduled: {exchange.scheduledAt}</Text>
          )}
          {exchange.dueDate && (
            <Text style={styles.dueText}>Return due date: {exchange.dueDate}</Text>
          )}
        </View>

        {/* Update Exchange Status (Completed / Pending / Cancelled) */}
        {exchange.status !== 'cancelled' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Update Exchange Status</Text>
            <Text style={styles.desc}>
              Let Revalue know the outcome of your meetup so both students can track or leave a review.
            </Text>
            <View style={styles.statusButtonsGrid}>
              <Pressable
                onPress={() => updateExchangeStatus(exchange.id, 'completed')}
                style={[
                  styles.statusChoice,
                  exchange.status === 'completed' && styles.statusChoiceDone,
                ]}
              >
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={exchange.status === 'completed' ? Colors.white : Colors.primary}
                />
                <Text
                  style={[
                    styles.statusChoiceText,
                    exchange.status === 'completed' && { color: Colors.white },
                  ]}
                >
                  Completed
                </Text>
              </Pressable>

              <Pressable
                onPress={() => updateExchangeStatus(exchange.id, 'pending')}
                style={[
                  styles.statusChoice,
                  exchange.status !== 'completed' && styles.statusChoicePending,
                ]}
              >
                <Ionicons
                  name="time"
                  size={20}
                  color={exchange.status !== 'completed' ? '#9C6300' : Colors.textSecondary}
                />
                <Text
                  style={[
                    styles.statusChoiceText,
                    exchange.status !== 'completed' && { color: '#9C6300' },
                  ]}
                >
                  Pending
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setShowCancelConfirm(true)}
                style={styles.statusChoice}
              >
                <Ionicons name="close-circle" size={20} color={Colors.error} />
                <Text style={[styles.statusChoiceText, { color: Colors.error }]}>
                  Cancelled
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Completed -> Earned Coins Celebration + Rating & Written Review */}
        {exchange.status === 'completed' && (
          <View style={styles.reviewBoxCard}>
            <View style={styles.rewardCelebration}>
              <View style={styles.earnedCoinsPill}>
                <Ionicons name="sparkles" size={15} color="#9C6300" />
                <Text style={styles.earnedCoinsText}>
                  You earned +{exchange.exchangeType === 'free' ? 60 : exchange.exchangeType === 'lend' || exchange.exchangeType === 'swap' ? 40 : 50} Revalue Coins!
                </Text>
              </View>
              <Text style={styles.rewardSubText}>
                Total balance: {user.coinsBalance ?? 0} Coins. Redeem for campus merch & partner coupons!
              </Text>
              <Pressable
                onPress={() => router.push('/rewards')}
                style={styles.rewardStoreBtn}
              >
                <Ionicons name="gift-outline" size={15} color={Colors.white} />
                <Text style={styles.rewardStoreBtnText}>Open Rewards Store →</Text>
              </Pressable>
            </View>

            <View style={styles.reviewHeaderRow}>
              <Ionicons name="star" size={20} color={Colors.accent} />
              <Text style={styles.sectionTitle}>
                {myReview ? 'Your Review' : `Rate ${otherName}`}
              </Text>
            </View>

            {myReview ? (
              <ReviewCard review={myReview} />
            ) : (
              <>
                <Text style={styles.desc}>
                  Exchange complete! Share a star rating and written review to help your campus community.
                </Text>
                <View style={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Pressable key={s} onPress={() => setRating(s)} hitSlop={6}>
                      <Ionicons
                        name={s <= rating ? 'star' : 'star-outline'}
                        size={34}
                        color={Colors.accent}
                      />
                    </Pressable>
                  ))}
                </View>
                {reviewError && <Text style={styles.errorText}>{reviewError}</Text>}
                <AppTextInput
                  label="Write a review (optional)"
                  multiline
                  placeholder="How was the meetup, punctuality, and item condition?"
                  value={comment}
                  onChangeText={setComment}
                />
                <PrimaryButton title="Submit rating & review" onPress={handleReview} />
              </>
            )}
          </View>
        )}

        {/* Progress Timeline */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Exchange Progress</Text>
          <StatusTimeline status={exchange.status} />
        </View>

        {/* Schedule Meetup */}
        {(exchange.status === 'agreement_accepted' ||
          exchange.status === 'exchange_scheduled' ||
          exchange.status === 'awaiting_handover') && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Schedule Meetup</Text>
            <AppTextInput
              label="Date & Time"
              value={scheduleDate}
              onChangeText={setScheduleDate}
            />
            <AppTextInput
              label="Campus meetup spot"
              value={pickupSpot}
              onChangeText={setPickupSpot}
            />
            <PrimaryButton
              title="Save meetup schedule"
              size="md"
              variant="secondary"
              onPress={() => scheduleExchange(exchange.id, scheduleDate, pickupSpot)}
            />
          </View>
        )}

        {/* Dual-Party Handover Confirmation */}
        {exchange.status !== 'completed' &&
          exchange.status !== 'cancelled' &&
          exchange.status !== 'in_progress' && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Dual-Party Handover</Text>
              <Text style={styles.desc}>
                Initiator: {exchange.initiatorConfirmed ? 'Confirmed' : 'Pending'} · Owner:{' '}
                {exchange.ownerConfirmed ? 'Confirmed' : 'Pending'}
              </Text>
              <PrimaryButton
                title={iConfirmed ? 'You confirmed handover' : 'Confirm handover'}
                disabled={iConfirmed}
                onPress={() => confirmHandover(exchange.id)}
              />
            </View>
          )}

        {/* Borrowing Return Management */}
        {exchange.exchangeType === 'lend' && exchange.status === 'in_progress' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Borrowing & Return</Text>
            <Text style={styles.desc}>
              Item is currently borrowed.{' '}
              {exchange.returnRequested
                ? 'Borrower has requested return confirmation.'
                : 'Request return when handing the item back.'}
            </Text>
            {isInitiator && !exchange.returnRequested && (
              <PrimaryButton
                title="Request return"
                onPress={() => requestBorrowReturn(exchange.id)}
              />
            )}
            {isOwner && (
              <PrimaryButton
                title="Confirm item returned"
                onPress={() => confirmBorrowReturn(exchange.id)}
              />
            )}
          </View>
        )}
      </ScrollView>

      <ConfirmationDialog
        visible={showCancelConfirm}
        title="Cancel exchange?"
        message="This will mark the exchange as cancelled and make the listing active again."
        confirmLabel="Cancel exchange"
        destructive
        onCancel={() => setShowCancelConfirm(false)}
        onConfirm={() => {
          cancelExchange(exchange.id);
          setShowCancelConfirm(false);
          router.back();
        }}
      />
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  receiptPill: {
    backgroundColor: Colors.lightBlue,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  receiptPillText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12,
    color: Colors.secondaryDark,
  },
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  statusBadge: {
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  statusBadgeText: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 10,
    color: Colors.deepTeal,
  },
  title: {
    fontFamily: FontFamily.headingBold,
    fontSize: 18,
    color: Colors.deepTeal,
  },
  terms: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 14,
    color: Colors.primaryDark,
  },
  meta: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  dueText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    color: Colors.secondaryDark,
  },
  sectionTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 16,
    color: Colors.deepTeal,
  },
  desc: {
    fontFamily: FontFamily.body,
    fontSize: 13.5,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  statusButtonsGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: 4,
  },
  statusChoice: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1.25,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  statusChoiceDone: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  statusChoicePending: {
    backgroundColor: Colors.lightYellow,
    borderColor: Colors.accent,
  },
  statusChoiceText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12,
    color: Colors.textPrimary,
  },
  reviewBoxCard: {
    backgroundColor: Colors.lightGreen,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: '#CBEBD9',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  reviewHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  earnedCoinsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: Colors.lightYellow,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  earnedCoinsText: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 12,
    color: '#9C6300',
  },
  rewardCelebration: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: '#F3D9A6',
    padding: Spacing.md,
    gap: 6,
    marginBottom: 4,
  },
  rewardSubText: {
    fontFamily: FontFamily.body,
    fontSize: 12.5,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  rewardStoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: Colors.deepTeal,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    marginTop: 2,
  },
  rewardStoreBtnText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12,
    color: Colors.white,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  errorText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: Colors.error,
  },
});
