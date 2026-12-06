import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, MobileShell } from '@/components/Layout';
import { ImageCarousel } from '@/components/ImageWidgets';
import {
  ExchangeTypeBadge,
  PriceLabel,
  RatingStars,
  UserAvatar,
  VerificationBadge,
} from '@/components/Badges';
import { ProductCard } from '@/components/ProductCard';
import { PrimaryButton } from '@/components/Buttons';
import { AppTextInput } from '@/components/Inputs';
import { ConfirmationDialog, EmptyState } from '@/components/Feedback';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useCurrentUser();
  const listings = useAppStore((s) => s.listings);
  const profiles = useAppStore((s) => s.profiles);
  const reviews = useAppStore((s) => s.reviews);
  const savedMap = useAppStore((s) => s.savedIds);
  const recordListingView = useAppStore((s) => s.recordListingView);
  const toggleSaveListing = useAppStore((s) => s.toggleSaveListing);
  const startConversation = useAppStore((s) => s.startConversation);
  const createOffer = useAppStore((s) => s.createOffer);
  const setListingStatus = useAppStore((s) => s.setListingStatus);
  const deleteListing = useAppStore((s) => s.deleteListing);
  const reportContent = useAppStore((s) => s.reportContent);

  const listing = listings.find((l) => l.id === id);
  const owner = profiles.find((p) => p.id === listing?.ownerId);
  const isOwner = user?.id === listing?.ownerId;
  const savedIds = user ? savedMap[user.id] ?? [] : [];
  const isSaved = listing ? savedIds.includes(listing.id) : false;

  const [showOfferModal, setShowOfferModal] = useState(false);
  const [offerPrice, setOfferPrice] = useState(
    listing?.price ? String(listing.price) : ''
  );
  const [startDate, setStartDate] = useState('2026-12-05');
  const [returnDate, setReturnDate] = useState('2026-12-10');
  const [swapItemText, setSwapItemText] = useState('');
  const [offerMessage, setOfferMessage] = useState('');
  const [offerError, setOfferError] = useState<string | null>(null);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('Inappropriate or prohibited item');
  const [reportDone, setReportDone] = useState(false);

  useEffect(() => {
    if (listing?.id) {
      recordListingView(listing.id);
    }
  }, [listing?.id, recordListingView]);

  const ownerReviews = useMemo(
    () => reviews.filter((r) => r.revieweeId === listing?.ownerId),
    [reviews, listing?.ownerId]
  );
  const ownerRating =
    ownerReviews.length > 0
      ? ownerReviews.reduce((a, r) => a + r.rating, 0) / ownerReviews.length
      : null;

  const similarListings = useMemo(
    () =>
      listings
        .filter(
          (l) =>
            l.id !== listing?.id &&
            l.status === 'active' &&
            l.categoryId === listing?.categoryId
        )
        .slice(0, 4),
    [listings, listing]
  );

  if (!listing) {
    return (
      <MobileShell edges={['top', 'bottom']}>
        <AppHeader title="Listing" showBack />
        <EmptyState
          title="Listing unavailable"
          message="This listing may have been removed or is no longer active."
          actionLabel="Explore marketplace"
          onAction={() => router.replace('/(tabs)/explore')}
        />
      </MobileShell>
    );
  }

  const discountPct =
    listing.exchangeType === 'sell' &&
    listing.originalPrice &&
    listing.price &&
    listing.originalPrice > listing.price
      ? Math.round(((listing.originalPrice - listing.price) / listing.originalPrice) * 100)
      : null;

  const handleChat = () => {
    if (!user) {
      router.push('/(auth)/login');
      return;
    }
    const conv = startConversation(listing.id, listing.ownerId);
    if (conv) {
      router.push(`/chat/${conv.id}`);
    }
  };

  const handleSendOffer = () => {
    setOfferError(null);
    if (listing.exchangeType === 'sell' && (!offerPrice || Number(offerPrice) <= 0)) {
      setOfferError('Enter a valid offer amount.');
      return;
    }
    if (listing.exchangeType === 'swap' && !swapItemText.trim()) {
      setOfferError('Describe the item you want to swap.');
      return;
    }

    const res = createOffer({
      listingId: listing.id,
      offeredPrice: listing.exchangeType === 'sell' ? Number(offerPrice) : null,
      proposedStartDate: listing.exchangeType === 'lend' ? startDate : null,
      proposedReturnDate: listing.exchangeType === 'lend' ? returnDate : null,
      offeredListingTitle: listing.exchangeType === 'swap' ? swapItemText : null,
      message: offerMessage,
    });

    if (!res.ok) {
      setOfferError(res.error ?? 'Could not submit request.');
      return;
    }
    setShowOfferModal(false);
    if (res.conversationId) {
      router.push(`/chat/${res.conversationId}`);
    }
  };

  const primaryActionLabel =
    listing.exchangeType === 'sell'
      ? 'Make an offer'
      : listing.exchangeType === 'lend'
      ? 'Request to borrow'
      : listing.exchangeType === 'swap'
      ? 'Propose a swap'
      : listing.exchangeType === 'free'
      ? 'Request item'
      : 'Respond to request';

  return (
    <MobileShell edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Hero Carousel with Floating Action Buttons */}
        <View style={styles.heroWrap}>
          <ImageCarousel images={listing.images} height={300} />

          <View style={styles.floatingTopBar}>
            <Pressable
              onPress={() => router.back()}
              style={styles.floatingBtn}
              accessibilityLabel="Go back"
            >
              <Ionicons name="arrow-back" size={20} color={Colors.deepTeal} />
            </Pressable>

            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable
                onPress={() =>
                  Share.share({
                    message: `Check out "${listing.title}" on Revalue Campus Marketplace!`,
                  })
                }
                style={styles.floatingBtn}
                accessibilityLabel="Share listing"
              >
                <Ionicons name="share-outline" size={19} color={Colors.deepTeal} />
              </Pressable>
              {!isOwner && (
                <Pressable
                  onPress={() => setShowReportModal(true)}
                  style={styles.floatingBtn}
                  accessibilityLabel="Report listing"
                >
                  <Ionicons name="flag-outline" size={18} color={Colors.textSecondary} />
                </Pressable>
              )}
            </View>
          </View>
        </View>

        {/* Elevated Overlapping Content Sheet */}
        <View style={styles.sheetContainer}>
          <View style={styles.badgesRow}>
            <ExchangeTypeBadge type={listing.exchangeType} />
            {discountPct !== null && discountPct >= 10 && (
              <View style={styles.discountTag}>
                <Text style={styles.discountTagText}>Save {discountPct}%</Text>
              </View>
            )}
            {listing.status !== 'active' && (
              <View style={styles.statusTag}>
                <Text style={styles.statusTagText}>{listing.status.toUpperCase()}</Text>
              </View>
            )}
            {listing.isDemo && (
              <View style={styles.demoTag}>
                <Text style={styles.demoTagText}>Sample Listing</Text>
              </View>
            )}
          </View>

          <Text style={styles.title}>{listing.title}</Text>

          <View style={styles.priceBlock}>
            <PriceLabel
              type={listing.exchangeType}
              price={listing.price}
              originalPrice={listing.originalPrice}
              size="lg"
            />
            {listing.isNegotiable && listing.exchangeType === 'sell' && (
              <View style={styles.negBadge}>
                <Ionicons name="chatbubble-outline" size={12} color={Colors.secondaryDark} />
                <Text style={styles.negText}>Negotiable</Text>
              </View>
            )}
          </View>

          {/* Attribute Pills */}
          <View style={styles.attrRow}>
            <View style={styles.attrPill}>
              <Ionicons name="sparkles-outline" size={13} color={Colors.primaryDark} />
              <Text style={styles.attrText}>
                {listing.condition.replace('_', ' ')}
              </Text>
            </View>
            <View style={styles.attrPill}>
              <Ionicons name="pricetag-outline" size={13} color={Colors.secondaryDark} />
              <Text style={styles.attrText}>{listing.categoryName}</Text>
            </View>
            <View style={styles.attrPill}>
              <Ionicons name="eye-outline" size={13} color={Colors.textSecondary} />
              <Text style={styles.attrText}>{listing.viewsCount} views</Text>
            </View>
          </View>

          {/* Description Card */}
          <View style={styles.sectionCard}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardIcon}>
                <Ionicons name="document-text-outline" size={16} color={Colors.primaryDark} />
              </View>
              <Text style={styles.sectionHeading}>About this item</Text>
            </View>
            <Text style={styles.description}>{listing.description}</Text>

            {listing.brand ? (
              <Text style={styles.brandText}>Brand: {listing.brand}</Text>
            ) : null}

            {listing.exchangeType === 'lend' && (
              <View style={styles.termsBox}>
                <Text style={styles.termsTitle}>Borrowing Terms</Text>
                <Text style={styles.termsText}>
                  Duration: {listing.borrowingMinDays ?? 1}–{listing.borrowingMaxDays ?? 7} days
                </Text>
                {listing.borrowingConditions ? (
                  <Text style={styles.termsText}>{listing.borrowingConditions}</Text>
                ) : null}
              </View>
            )}

            {listing.exchangeType === 'swap' && listing.desiredItem ? (
              <View style={styles.termsBox}>
                <Text style={styles.termsTitle}>Looking to Swap For</Text>
                <Text style={styles.termsText}>{listing.desiredItem}</Text>
              </View>
            ) : null}
          </View>

          {/* Pickup & Campus Safety Card */}
          <View style={styles.sectionCard}>
            <View style={styles.cardHeaderRow}>
              <View style={[styles.cardIcon, { backgroundColor: Colors.lightBlue }]}>
                <Ionicons name="location-outline" size={16} color={Colors.secondaryDark} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.sectionHeading}>{listing.campusLocation}</Text>
                <Text style={styles.subLocText}>{listing.collegeName}</Text>
              </View>
            </View>
            <View style={styles.safetyBox}>
              <Ionicons name="shield-checkmark-outline" size={16} color={Colors.primaryDark} />
              <Text style={styles.safetyText}>
                Meet in a public campus spot, inspect the item before confirming handover, and never share OTPs or bank credentials.
              </Text>
            </View>
          </View>

          {/* Seller Profile Card */}
          <Pressable
            onPress={() => router.push(`/user/${listing.ownerId}`)}
            style={styles.sellerCard}
          >
            <UserAvatar
              uri={owner?.avatarUrl ?? listing.ownerAvatar}
              name={listing.ownerName}
              size={50}
            />
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.sellerName}>{listing.ownerName}</Text>
              <VerificationBadge status={listing.ownerVerification} />
              {ownerRating !== null && (
                <RatingStars rating={ownerRating} count={ownerReviews.length} />
              )}
            </View>
            <Text style={styles.viewProfileText}>Profile →</Text>
          </Pressable>

          {/* Owner Management Controls */}
          {isOwner && (
            <View style={styles.ownerPanel}>
              <Text style={styles.sectionHeading}>Manage your listing</Text>
              <View style={styles.ownerButtons}>
                <PrimaryButton
                  title="Edit listing"
                  size="sm"
                  variant="outline"
                  onPress={() => router.push(`/listing/edit/${listing.id}`)}
                  style={{ flex: 1 }}
                />
                <PrimaryButton
                  title={listing.status === 'reserved' ? 'Mark active' : 'Mark reserved'}
                  size="sm"
                  variant="secondary"
                  onPress={() =>
                    setListingStatus(
                      listing.id,
                      listing.status === 'reserved' ? 'active' : 'reserved'
                    )
                  }
                  style={{ flex: 1 }}
                />
              </View>
              <PrimaryButton
                title="Delete listing"
                size="sm"
                variant="danger"
                onPress={() => setShowDeleteConfirm(true)}
                style={{ marginTop: Spacing.sm }}
              />
            </View>
          )}

          {/* Similar listings */}
          {similarListings.length > 0 && (
            <View style={{ marginTop: Spacing.sm }}>
              <Text style={styles.sectionHeading}>Similar on campus</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: Spacing.md, paddingTop: Spacing.sm }}
              >
                {similarListings.map((sim) => (
                  <ProductCard
                    key={sim.id}
                    listing={sim}
                    horizontal
                    onPress={() => router.push(`/listing/${sim.id}`)}
                  />
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Bar */}
      {!isOwner && (
        <View style={styles.bottomBar}>
          <Pressable
            onPress={() => toggleSaveListing(listing.id)}
            style={styles.heartBtn}
            accessibilityLabel="Save listing"
          >
            <Ionicons
              name={isSaved ? 'heart' : 'heart-outline'}
              size={22}
              color={isSaved ? Colors.error : Colors.deepTeal}
            />
          </Pressable>
          <PrimaryButton
            title="Chat"
            variant="outline"
            size="md"
            leftIcon={<Ionicons name="chatbubble-outline" size={16} color={Colors.deepTeal} />}
            onPress={handleChat}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            title={primaryActionLabel}
            size="md"
            onPress={() => setShowOfferModal(true)}
            disabled={listing.status !== 'active'}
            style={{ flex: 1.5 }}
          />
        </View>
      )}

      {/* Offer / Borrow / Swap / Giveaway Modal */}
      <Modal
        visible={showOfferModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowOfferModal(false)}
      >
        <View style={styles.sheetBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>{primaryActionLabel}</Text>
              <Pressable onPress={() => setShowOfferModal(false)}>
                <Ionicons name="close" size={22} color={Colors.deepTeal} />
              </Pressable>
            </View>

            {offerError && <Text style={styles.errorText}>{offerError}</Text>}

            {listing.exchangeType === 'sell' && (
              <AppTextInput
                label="Your offer price (₹)"
                keyboardType="numeric"
                value={offerPrice}
                onChangeText={setOfferPrice}
                placeholder="e.g. 150"
              />
            )}

            {listing.exchangeType === 'lend' && (
              <View style={{ flexDirection: 'row', gap: Spacing.md }}>
                <AppTextInput
                  label="Start date"
                  value={startDate}
                  onChangeText={setStartDate}
                  containerStyle={{ flex: 1 }}
                />
                <AppTextInput
                  label="Return date"
                  value={returnDate}
                  onChangeText={setReturnDate}
                  containerStyle={{ flex: 1 }}
                />
              </View>
            )}

            {listing.exchangeType === 'swap' && (
              <AppTextInput
                label="What item are you offering?"
                value={swapItemText}
                onChangeText={setSwapItemText}
                placeholder="e.g. Wooden study lamp + ₹100"
              />
            )}

            <AppTextInput
              label="Message to owner (optional)"
              value={offerMessage}
              onChangeText={setOfferMessage}
              multiline
              placeholder="Hi! When and where on campus works for a meetup?"
            />

            <PrimaryButton title="Send request" onPress={handleSendOffer} />
          </View>
        </View>
      </Modal>

      {/* Report Modal */}
      <Modal
        visible={showReportModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowReportModal(false)}
      >
        <View style={styles.sheetBackdrop}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Report listing</Text>
            {reportDone ? (
              <>
                <Text style={styles.description}>
                  Thank you. Our campus moderation team will review this report.
                </Text>
                <PrimaryButton
                  title="Close"
                  onPress={() => {
                    setReportDone(false);
                    setShowReportModal(false);
                  }}
                  style={{ marginTop: Spacing.md }}
                />
              </>
            ) : (
              <>
                <AppTextInput
                  label="Reason"
                  value={reportReason}
                  onChangeText={setReportReason}
                />
                <View style={{ flexDirection: 'row', gap: Spacing.md }}>
                  <PrimaryButton
                    title="Cancel"
                    variant="outline"
                    onPress={() => setShowReportModal(false)}
                    style={{ flex: 1 }}
                  />
                  <PrimaryButton
                    title="Submit report"
                    variant="danger"
                    onPress={() => {
                      reportContent({
                        targetType: 'listing',
                        targetId: listing.id,
                        targetTitle: listing.title,
                        reason: reportReason,
                      });
                      setReportDone(true);
                    }}
                    style={{ flex: 1 }}
                  />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      <ConfirmationDialog
        visible={showDeleteConfirm}
        title="Delete listing?"
        message="This will permanently remove your listing from Revalue."
        confirmLabel="Delete"
        destructive
        onCancel={() => setShowDeleteConfirm(false)}
        onConfirm={() => {
          deleteListing(listing.id);
          setShowDeleteConfirm(false);
          router.back();
        }}
      />
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: 100,
  },
  heroWrap: {
    position: 'relative',
  },
  floatingTopBar: {
    position: 'absolute',
    top: 12,
    left: 14,
    right: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  floatingBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  sheetContainer: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -22,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  discountTag: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  discountTagText: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 11,
    color: Colors.deepTeal,
  },
  statusTag: {
    backgroundColor: Colors.lightYellow,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  statusTagText: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 10.5,
    color: '#9C6300',
  },
  demoTag: {
    backgroundColor: Colors.lightBlue,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  demoTagText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 10.5,
    color: Colors.secondaryDark,
  },
  title: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 22,
    lineHeight: 28,
    color: Colors.deepTeal,
  },
  priceBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  negBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.lightBlue,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  negText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 11.5,
    color: Colors.secondaryDark,
  },
  attrRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  attrPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  attrText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12,
    color: Colors.textPrimary,
    textTransform: 'capitalize',
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  cardIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: Colors.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeading: {
    fontFamily: FontFamily.headingBold,
    fontSize: 15.5,
    color: Colors.deepTeal,
  },
  subLocText: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  description: {
    fontFamily: FontFamily.body,
    fontSize: 14.5,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  brandText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  termsBox: {
    marginTop: 4,
    backgroundColor: Colors.lightBlue,
    padding: Spacing.md,
    borderRadius: Radius.md,
    gap: 3,
  },
  termsTitle: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12.5,
    color: Colors.secondaryDark,
  },
  termsText: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  safetyBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: Colors.lightGreen,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginTop: 2,
  },
  safetyText: {
    flex: 1,
    fontFamily: FontFamily.body,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.textSecondary,
  },
  sellerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  sellerName: {
    fontFamily: FontFamily.headingBold,
    fontSize: 15,
    color: Colors.deepTeal,
  },
  viewProfileText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12.5,
    color: Colors.secondary,
  },
  ownerPanel: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  ownerButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    ...Shadows.elevated,
  },
  heartBtn: {
    width: 46,
    height: 46,
    borderRadius: Radius.md,
    borderWidth: 1.25,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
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
    gap: Spacing.sm,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  sheetTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 18,
    color: Colors.deepTeal,
  },
  errorText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: Colors.error,
  },
  coinsRedeemBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.lightYellow,
    borderWidth: 1,
    borderColor: '#F3D9A6',
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  coinsRedeemBoxActive: {
    backgroundColor: Colors.lightGreen,
    borderColor: Colors.primary,
  },
  coinsRedeemTitle: {
    fontFamily: FontFamily.headingSemiBold,
    fontSize: 13,
    color: Colors.deepTeal,
  },
  coinsRedeemSub: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
