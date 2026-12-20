export type ExchangeType = 'sell' | 'lend' | 'swap' | 'free' | 'wanted';

export type ProductCondition =
  | 'new'
  | 'like_new'
  | 'good'
  | 'fair'
  | 'needs_repair';

export type ListingStatus =
  | 'draft'
  | 'active'
  | 'reserved'
  | 'unavailable'
  | 'completed'
  | 'removed';

export type VerificationStatus =
  | 'unverified'
  | 'pending'
  | 'verified'
  | 'rejected';

export type UserRole = 'student' | 'admin';

export type OfferStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'countered'
  | 'withdrawn'
  | 'expired';

export type ExchangeStatus =
  | 'request_created'
  | 'negotiation'
  | 'agreement_accepted'
  | 'exchange_scheduled'
  | 'awaiting_handover'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'disputed';

export type ReportStatus = 'pending' | 'reviewing' | 'resolved' | 'dismissed';

export interface College {
  id: string;
  name: string;
  shortName: string;
  domain?: string;
  city: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  isActive: boolean;
}

export interface Profile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  collegeId: string;
  collegeName: string;
  course: string;
  academicYear: string;
  campus?: string;
  bio?: string;
  preferredCategories: string[];
  verificationStatus: VerificationStatus;
  role: UserRole;
  coinsBalance?: number;
  isSuspended?: boolean;
  showProfilePublicly?: boolean;
  notificationPrefs?: {
    messages: boolean;
    offers: boolean;
    exchanges: boolean;
    reminders: boolean;
  };
  createdAt: string;
}

export interface Listing {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerAvatar?: string | null;
  ownerVerification: VerificationStatus;
  collegeId: string;
  collegeName: string;
  categoryId: string;
  categoryName: string;
  title: string;
  description: string;
  exchangeType: ExchangeType;
  requestIntent?: 'buy' | 'borrow' | 'swap';
  price?: number | null;
  originalPrice?: number | null;
  isNegotiable: boolean;
  condition: ProductCondition;
  quantity: number;
  brand?: string;
  desiredItem?: string;
  borrowingMinDays?: number;
  borrowingMaxDays?: number;
  refundableDeposit?: number | null;
  borrowingConditions?: string;
  pickupInstructions?: string;
  campusLocation: string;
  images: string[];
  tags: string[];
  status: ListingStatus;
  viewsCount: number;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage?: string;
  listingExchangeType: ExchangeType;
  participantIds: string[];
  otherUserId: string;
  otherUserName: string;
  otherUserAvatar?: string | null;
  otherUserVerified: VerificationStatus;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
  isArchived?: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  messageType: 'text' | 'image' | 'offer' | 'system';
  content: string;
  attachmentUrl?: string | null;
  offerId?: string | null;
  createdAt: string;
  readAt?: string | null;
}

export interface Offer {
  id: string;
  listingId: string;
  listingTitle: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  conversationId: string;
  exchangeType: ExchangeType;
  offeredPrice?: number | null;
  proposedStartDate?: string | null;
  proposedReturnDate?: string | null;
  offeredListingId?: string | null;
  offeredListingTitle?: string | null;
  redeemedCoins?: number;
  coinDiscount?: number;
  message?: string;
  status: OfferStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Exchange {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage?: string;
  initiatorId: string;
  initiatorName: string;
  ownerId: string;
  ownerName: string;
  acceptedOfferId?: string | null;
  exchangeType: ExchangeType;
  agreedPrice?: number | null;
  redeemedCoins?: number;
  coinDiscount?: number;
  finalPayable?: number | null;
  agreedTerms: string;
  pickupLocation: string;
  scheduledAt?: string | null;
  dueDate?: string | null;
  returnRequested?: boolean;
  returnConfirmed?: boolean;
  status: ExchangeStatus;
  initiatorConfirmed: boolean;
  ownerConfirmed: boolean;
  coinsAwarded?: boolean;
  createdAt: string;
  completedAt?: string | null;
}

export interface CoinTransaction {
  id: string;
  userId: string;
  type: 'earned' | 'redeemed';
  coins: number;
  rupeeValue: number;
  title: string;
  relatedExchangeId?: string;
  createdAt: string;
}

export interface RewardItem {
  id: string;
  title: string;
  partner: string;
  category: 'merchandise' | 'campus_coupon' | 'brand_voucher';
  costCoins: number;
  description: string;
  icon: string;
}

export interface RedeemedReward {
  id: string;
  userId: string;
  rewardId: string;
  rewardTitle: string;
  partner: string;
  costCoins: number;
  voucherCode: string;
  redeemedAt: string;
}

export interface Review {
  id: string;
  exchangeId: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar?: string | null;
  revieweeId: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  type:
    | 'message'
    | 'offer'
    | 'counteroffer'
    | 'offer_accepted'
    | 'offer_rejected'
    | 'borrow_request'
    | 'swap_proposal'
    | 'giveaway_request'
    | 'exchange_scheduled'
    | 'exchange_completed'
    | 'borrow_reminder'
    | 'listing_status'
    | 'review'
    | 'verification';
  title: string;
  body: string;
  relatedId?: string;
  relatedRoute?: string;
  isRead: boolean;
  createdAt: string;
}

export interface ReportItem {
  id: string;
  reporterId: string;
  reporterName: string;
  targetType: 'listing' | 'user' | 'review';
  targetId: string;
  targetTitle: string;
  reason: string;
  details?: string;
  status: ReportStatus;
  resolutionNote?: string;
  createdAt: string;
}

export type VerificationMethod =
  | 'institutional_email'
  | 'college_id'
  | 'invite_code'
  | 'manual_review';

export interface VerificationRequest {
  id: string;
  userId: string;
  userName: string;
  email: string;
  collegeName: string;
  method: VerificationMethod;
  inviteCode?: string;
  institutionalEmail?: string;
  rollNumber?: string;
  idCardFrontUri?: string;
  idCardBackUri?: string;
  status: VerificationStatus;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}
