import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, MobileShell } from '@/components/Layout';
import { ExchangeTypeBadge, VerificationBadge } from '@/components/Badges';
import { AppTextInput } from '@/components/Inputs';
import { PrimaryButton } from '@/components/Buttons';
import { EmptyState } from '@/components/Feedback';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

export default function OrderConfirmationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useCurrentUser();
  const exchange = useAppStore((s) => s.exchanges.find((e) => e.id === id));
  const listing = useAppStore((s) =>
    s.listings.find((l) => l.id === exchange?.listingId)
  );
  const profiles = useAppStore((s) => s.profiles);
  const scheduleExchange = useAppStore((s) => s.scheduleExchange);

  const [meetupDate, setMeetupDate] = useState(
    exchange?.scheduledAt || '2026-12-07 17:00'
  );
  const [meetupSpot, setMeetupSpot] = useState(
    exchange?.pickupLocation || listing?.campusLocation || ''
  );
  const [savedSchedule, setSavedSchedule] = useState(false);

  if (!exchange || !user) {
    return (
      <MobileShell edges={['top', 'bottom']}>
        <AppHeader title="Order Confirmation" showBack />
        <EmptyState
          title="Order not found"
          message="Could not find this confirmed agreement."
          actionLabel="Go to My Activity"
          onAction={() => router.replace('/(tabs)/activity')}
        />
      </MobileShell>
    );
  }

  const initiator = profiles.find((p) => p.id === exchange.initiatorId);
  const owner = profiles.find((p) => p.id === exchange.ownerId);

  const listedPrice = listing?.price ?? 0;
  const agreedPrice = exchange.agreedPrice ?? 0;
  const savings =
    exchange.exchangeType === 'sell' && listedPrice > agreedPrice
      ? listedPrice - agreedPrice
      : 0;

  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader title="Order Confirmed" showBack />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Confirmation Hero */}
        <View style={styles.heroCard}>
          <View style={styles.checkHalo}>
            <View style={styles.checkCircle}>
              <Ionicons name="checkmark" size={34} color={Colors.white} />
            </View>
          </View>
          <Text style={styles.heroTitle}>Agreement Confirmed!</Text>
          <Text style={styles.heroSub}>
            Both students have agreed on the terms. Schedule your campus meetup and update the exchange status after handover.
          </Text>
          <View style={styles.refPill}>
            <Text style={styles.refText}>
              Ref: #{exchange.id.slice(-8).toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Item Summary */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Item Details</Text>
          <View style={styles.itemRow}>
            {exchange.listingImage ? (
              <Image
                source={{ uri: exchange.listingImage }}
                style={styles.itemImage}
              />
            ) : (
              <View style={styles.itemImagePlaceholder}>
                <Ionicons name="cube-outline" size={24} color={Colors.primary} />
              </View>
            )}
            <View style={{ flex: 1, gap: 4 }}>
              <ExchangeTypeBadge type={exchange.exchangeType} />
              <Text style={styles.itemTitle} numberOfLines={2}>
                {exchange.listingTitle}
              </Text>
              {listing ? (
                <Text style={styles.itemMeta}>
                  {listing.categoryName} · {listing.condition.replace('_', ' ')}
                </Text>
              ) : null}
            </View>
          </View>
        </View>

        {/* Pricing & Terms Breakdown */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Pricing & Exchange Summary</Text>

          {exchange.exchangeType === 'sell' && (
            <>
              <View style={styles.lineRow}>
                <Text style={styles.lineLabel}>Listed price</Text>
                <Text style={styles.lineValue}>
                  ₹{listedPrice.toLocaleString('en-IN')}
                </Text>
              </View>
              {savings > 0 && (
                <View style={styles.lineRow}>
                  <Text style={styles.lineLabel}>Negotiated discount</Text>
                  <Text style={[styles.lineValue, { color: Colors.primaryDark }]}>
                    -₹{savings.toLocaleString('en-IN')}
                  </Text>
                </View>
              )}
              <View style={styles.divider} />
              <View style={styles.lineRow}>
                <Text style={styles.totalLabel}>Agreed total</Text>
                <Text style={styles.totalValue}>
                  ₹{agreedPrice.toLocaleString('en-IN')}
                </Text>
              </View>
            </>
          )}

          {exchange.exchangeType === 'lend' && (
            <>
              <View style={styles.lineRow}>
                <Text style={styles.lineLabel}>Borrowing fee</Text>
                <Text style={[styles.lineValue, { color: Colors.primaryDark }]}>
                  Free (Campus Share)
                </Text>
              </View>
              <View style={styles.lineRow}>
                <Text style={styles.lineLabel}>Refundable deposit</Text>
                <Text style={styles.lineValue}>
                  {agreedPrice > 0 ? `₹${agreedPrice.toLocaleString('en-IN')}` : 'None'}
                </Text>
              </View>
              {exchange.dueDate && (
                <View style={styles.lineRow}>
                  <Text style={styles.lineLabel}>Return due date</Text>
                  <Text style={[styles.lineValue, { color: Colors.secondaryDark }]}>
                    {exchange.dueDate}
                  </Text>
                </View>
              )}
            </>
          )}

          {exchange.exchangeType === 'swap' && (
            <View style={styles.lineRow}>
              <Text style={styles.lineLabel}>Agreed swap</Text>
              <Text style={[styles.lineValue, { flex: 1, textAlign: 'right' }]}>
                {exchange.agreedTerms}
              </Text>
            </View>
          )}

          {exchange.exchangeType === 'free' && (
            <View style={styles.lineRow}>
              <Text style={styles.lineLabel}>Total price</Text>
              <Text style={[styles.totalValue, { color: Colors.primary }]}>
                Free (₹0)
              </Text>
            </View>
          )}

          <View style={styles.infoNote}>
            <Ionicons name="shield-checkmark-outline" size={16} color={Colors.secondaryDark} />
            <Text style={styles.infoNoteText}>
              Direct peer-to-peer exchange: settle any agreed payment or deposit directly at campus handover. Revalue charges ₹0 platform fees.
            </Text>
          </View>
        </View>

        {/* Participants */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Participants</Text>
          <View style={styles.participantRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.roleLabel}>
                {exchange.exchangeType === 'sell'
                  ? 'Buyer'
                  : exchange.exchangeType === 'lend'
                  ? 'Borrower'
                  : 'Requester'}
              </Text>
              <Text style={styles.personName}>{exchange.initiatorName}</Text>
            </View>
            <VerificationBadge
              status={initiator?.verificationStatus ?? 'unverified'}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.participantRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.roleLabel}>
                {exchange.exchangeType === 'sell'
                  ? 'Seller'
                  : exchange.exchangeType === 'lend'
                  ? 'Lender'
                  : 'Owner'}
              </Text>
              <Text style={styles.personName}>{exchange.ownerName}</Text>
            </View>
            <VerificationBadge
              status={owner?.verificationStatus ?? 'unverified'}
            />
          </View>
        </View>

        {/* Schedule Campus Meetup */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Schedule Campus Meetup</Text>
          <AppTextInput
            label="Date & Time"
            value={meetupDate}
            onChangeText={(v) => {
              setMeetupDate(v);
              setSavedSchedule(false);
            }}
          />
          <AppTextInput
            label="Public campus pickup spot"
            value={meetupSpot}
            onChangeText={(v) => {
              setMeetupSpot(v);
              setSavedSchedule(false);
            }}
          />
          <PrimaryButton
            title={savedSchedule ? 'Meetup scheduled!' : 'Confirm meetup time'}
            variant="secondary"
            size="md"
            onPress={() => {
              scheduleExchange(exchange.id, meetupDate, meetupSpot);
              setSavedSchedule(true);
            }}
          />
        </View>

        {/* Primary Next Actions */}
        <View style={styles.actionsWrap}>
          <PrimaryButton
            title="Update Exchange Status & Handover"
            onPress={() => router.replace(`/exchange/${exchange.id}`)}
          />
          <PrimaryButton
            title="Back to Chat"
            variant="outline"
            onPress={() => router.back()}
          />
        </View>
      </ScrollView>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  heroCard: {
    backgroundColor: Colors.lightGreen,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: '#CBEBD9',
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  checkHalo: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    ...Shadows.card,
  },
  checkCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 22,
    color: Colors.deepTeal,
    textAlign: 'center',
  },
  heroSub: {
    fontFamily: FontFamily.body,
    fontSize: 13.5,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  refPill: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: 4,
  },
  refText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12,
    color: Colors.deepTeal,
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
  sectionTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 16,
    color: Colors.deepTeal,
    marginBottom: 2,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  itemImage: {
    width: 72,
    height: 72,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceMuted,
  },
  itemImagePlaceholder: {
    width: 72,
    height: 72,
    borderRadius: Radius.md,
    backgroundColor: Colors.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 15,
    color: Colors.deepTeal,
  },
  itemMeta: {
    fontFamily: FontFamily.body,
    fontSize: 12.5,
    color: Colors.textSecondary,
    textTransform: 'capitalize',
  },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  lineLabel: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  lineValue: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.surfaceMuted,
    marginVertical: 4,
  },
  totalLabel: {
    fontFamily: FontFamily.headingBold,
    fontSize: 15.5,
    color: Colors.deepTeal,
  },
  totalValue: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 18,
    color: Colors.deepTeal,
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: Colors.lightBlue,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginTop: 4,
  },
  infoNoteText: {
    flex: 1,
    fontFamily: FontFamily.body,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.secondaryDark,
  },
  participantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  roleLabel: {
    fontFamily: FontFamily.body,
    fontSize: 11.5,
    color: Colors.textMuted,
  },
  personName: {
    fontFamily: FontFamily.headingSemiBold,
    fontSize: 14.5,
    color: Colors.deepTeal,
  },
  actionsWrap: {
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
});
