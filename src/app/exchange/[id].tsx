import React, { useState } from 'react';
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
import { AppHeader, MobileShell } from '@/components/Layout';
import { StatusTimeline } from '@/components/ExchangeWidgets';
import { AppTextInput } from '@/components/Inputs';
import { PrimaryButton } from '@/components/Buttons';
import { ConfirmationDialog, EmptyState } from '@/components/Feedback';
import { Colors, FontFamily, Radius, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

export default function ExchangeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useCurrentUser();
  const exchange = useAppStore((s) => s.exchanges.find((e) => e.id === id));
  const reviews = useAppStore((s) => s.reviews);
  const scheduleExchange = useAppStore((s) => s.scheduleExchange);
  const confirmHandover = useAppStore((s) => s.confirmHandover);
  const requestBorrowReturn = useAppStore((s) => s.requestBorrowReturn);
  const confirmBorrowReturn = useAppStore((s) => s.confirmBorrowReturn);
  const cancelExchange = useAppStore((s) => s.cancelExchange);
  const submitReview = useAppStore((s) => s.submitReview);

  const [scheduleDate, setScheduleDate] = useState('2026-12-05 17:00');
  const [pickupSpot, setPickupSpot] = useState(exchange?.pickupLocation ?? '');
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const [showReviewModal, setShowReviewModal] = useState(false);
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
  const alreadyReviewed = reviews.some(
    (r) => r.exchangeId === exchange.id && r.reviewerId === user.id
  );

  const handleReview = () => {
    setReviewError(null);
    const res = submitReview(exchange.id, rating, comment);
    if (!res.ok) {
      setReviewError(res.error ?? 'Could not submit review.');
      return;
    }
    setShowReviewModal(false);
  };

  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader title="Exchange Details" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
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

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Exchange Progress</Text>
          <StatusTimeline status={exchange.status} />
        </View>

        {/* Schedule Meetup */}
        {(exchange.status === 'agreement_accepted' ||
          exchange.status === 'exchange_scheduled') && (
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

        {/* Handover Confirmation */}
        {exchange.status !== 'completed' &&
          exchange.status !== 'cancelled' &&
          exchange.status !== 'in_progress' && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Handover Confirmation</Text>
              <Text style={styles.desc}>
                Both participants must confirm handover. Initiator:{' '}
                {exchange.initiatorConfirmed ? 'Confirmed' : 'Pending'} · Owner:{' '}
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

        {/* Completed -> Review */}
        {exchange.status === 'completed' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Exchange Completed</Text>
            <Text style={styles.desc}>
              Thank you for keeping things moving in your campus community!
            </Text>
            {!alreadyReviewed ? (
              <PrimaryButton
                title="Leave a rating & review"
                onPress={() => setShowReviewModal(true)}
              />
            ) : (
              <Text style={styles.reviewedText}>You submitted a review for this exchange.</Text>
            )}
          </View>
        )}

        {exchange.status !== 'completed' && exchange.status !== 'cancelled' && (
          <PrimaryButton
            title="Cancel exchange"
            variant="outline"
            onPress={() => setShowCancelConfirm(true)}
          />
        )}
      </ScrollView>

      {/* Review Modal */}
      <Modal
        visible={showReviewModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowReviewModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.sectionTitle}>Rate your experience</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Pressable key={s} onPress={() => setRating(s)}>
                  <Ionicons
                    name={s <= rating ? 'star' : 'star-outline'}
                    size={32}
                    color={Colors.accent}
                  />
                </Pressable>
              ))}
            </View>
            {reviewError && <Text style={styles.errorText}>{reviewError}</Text>}
            <AppTextInput
              label="Written review (optional)"
              multiline
              placeholder="How was the meetup and item condition?"
              value={comment}
              onChangeText={setComment}
            />
            <View style={{ flexDirection: 'row', gap: Spacing.md }}>
              <PrimaryButton
                title="Cancel"
                variant="outline"
                onPress={() => setShowReviewModal(false)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Submit review"
                onPress={handleReview}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmationDialog
        visible={showCancelConfirm}
        title="Cancel exchange?"
        message="This will cancel the agreement and make the listing active again."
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
    gap: Spacing.sm,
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
  reviewedText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: Colors.primaryDark,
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
