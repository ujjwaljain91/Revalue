import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  AppNotification,
  AuditLogEntry,
  Category,
  College,
  Conversation,
  Exchange,
  ExchangeType,
  Listing,
  ListingStatus,
  Message,
  Offer,
  ProductCondition,
  Profile,
  ReportItem,
  Review,
  VerificationRequest,
} from '@/types/models';
import {
  CATEGORIES,
  DEMO_AUDIT_LOGS,
  DEMO_COLLEGES,
  DEMO_CONVERSATIONS,
  DEMO_EXCHANGES,
  DEMO_LISTINGS,
  DEMO_MESSAGES,
  DEMO_NOTIFICATIONS,
  DEMO_OFFERS,
  DEMO_PROFILES,
  DEMO_REPORTS,
  DEMO_REVIEWS,
  DEMO_VERIFICATION_REQUESTS,
} from '@/data/seed';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const PROHIBITED_KEYWORDS = [
  'weapon',
  'gun',
  'knife',
  'firearm',
  'alcohol',
  'liquor',
  'vodka',
  'whiskey',
  'beer',
  'drug',
  'weed',
  'cannabis',
  'vape',
  'counterfeit',
  'fake id',
];

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export interface CreateListingInput {
  title: string;
  description: string;
  categoryId: string;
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
  tags?: string[];
  status?: 'active' | 'draft';
}

interface AppState {
  hasCompletedOnboarding: boolean;
  currentUserId: string | null;
  pendingResetEmail: string | null;

  colleges: College[];
  categories: Category[];
  profiles: Profile[];
  passwords: Record<string, string>;
  listings: Listing[];
  savedIds: Record<string, string[]>;
  recentlyViewedIds: string[];
  recentSearches: string[];
  savedSearches: { id: string; query: string; createdAt: string }[];

  conversations: Conversation[];
  messages: Message[];
  offers: Offer[];
  exchanges: Exchange[];
  reviews: Review[];
  notifications: AppNotification[];
  blockedUserIds: Record<string, string[]>;
  reports: ReportItem[];
  verificationRequests: VerificationRequest[];
  auditLogs: AuditLogEntry[];

  // Actions
  completeOnboarding: () => void;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginDemo: (role?: 'student' | 'admin') => void;
  register: (data: {
    fullName: string;
    email: string;
    password: string;
    collegeId: string;
    customCollegeName?: string;
    course: string;
    academicYear: string;
    campus?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  requestPasswordReset: (email: string) => { ok: boolean; error?: string };
  resetPassword: (newPassword: string) => { ok: boolean; error?: string };
  changePassword: (current: string, next: string) => { ok: boolean; error?: string };
  updateProfile: (patch: Partial<Profile>) => void;
  submitVerification: (method: 'institutional_email' | 'invite_code' | 'manual_review', inviteCode?: string) => void;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;

  createListing: (input: CreateListingInput) => { ok: boolean; listing?: Listing; error?: string };
  updateListing: (id: string, patch: Partial<Listing>) => { ok: boolean; error?: string };
  deleteListing: (id: string) => void;
  setListingStatus: (id: string, status: ListingStatus) => void;
  repostListing: (id: string) => void;
  recordListingView: (id: string) => void;

  toggleSaveListing: (listingId: string) => void;
  addRecentSearch: (query: string) => void;
  saveSearch: (query: string) => void;
  removeSavedSearch: (id: string) => void;

  startConversation: (listingId: string, otherUserId: string) => Conversation | null;
  sendMessage: (conversationId: string, content: string, messageType?: Message['messageType'], attachmentUrl?: string | null) => void;
  markConversationRead: (conversationId: string) => void;
  archiveConversation: (conversationId: string) => void;

  createOffer: (input: {
    listingId: string;
    offeredPrice?: number | null;
    proposedStartDate?: string | null;
    proposedReturnDate?: string | null;
    offeredListingId?: string | null;
    offeredListingTitle?: string | null;
    message?: string;
  }) => { ok: boolean; offer?: Offer; conversationId?: string; error?: string };
  respondToOffer: (offerId: string, action: 'accepted' | 'rejected' | 'withdrawn' | 'countered', counterPrice?: number) => void;

  scheduleExchange: (exchangeId: string, scheduledAt: string, pickupLocation?: string) => void;
  confirmHandover: (exchangeId: string) => void;
  requestBorrowReturn: (exchangeId: string) => void;
  confirmBorrowReturn: (exchangeId: string) => void;
  cancelExchange: (exchangeId: string) => void;

  submitReview: (exchangeId: string, rating: number, comment?: string) => { ok: boolean; error?: string };
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  reportContent: (input: { targetType: 'listing' | 'user' | 'review'; targetId: string; targetTitle: string; reason: string; details?: string }) => void;
  blockUser: (targetUserId: string) => void;
  unblockUser: (targetUserId: string) => void;

  // Admin
  adminReviewVerification: (requestId: string, decision: 'verified' | 'rejected') => void;
  adminToggleSuspendUser: (userId: string) => void;
  adminSetListingStatus: (listingId: string, status: ListingStatus, reason?: string) => void;
  adminResolveReport: (reportId: string, status: 'resolved' | 'dismissed', note?: string) => void;
  adminAddCategory: (name: string, icon: string) => void;
  adminToggleCategory: (categoryId: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      hasCompletedOnboarding: false,
      currentUserId: null,
      pendingResetEmail: null,

      colleges: DEMO_COLLEGES,
      categories: CATEGORIES,
      profiles: DEMO_PROFILES,
      passwords: {
        'aarav.demo@nit.edu': 'Demo1234!',
        'priya.demo@nit.edu': 'Demo1234!',
        'rohan.demo@nit.edu': 'Demo1234!',
        'admin.demo@nit.edu': 'Admin1234!',
      },
      listings: DEMO_LISTINGS,
      savedIds: { 'user-demo-student': ['lst-2', 'lst-5'] },
      recentlyViewedIds: ['lst-1', 'lst-3'],
      recentSearches: ['Textbooks', 'Keyboard', 'Calculator'],
      savedSearches: [],

      conversations: DEMO_CONVERSATIONS,
      messages: DEMO_MESSAGES,
      offers: DEMO_OFFERS,
      exchanges: DEMO_EXCHANGES,
      reviews: DEMO_REVIEWS,
      notifications: DEMO_NOTIFICATIONS,
      blockedUserIds: {},
      reports: DEMO_REPORTS,
      verificationRequests: DEMO_VERIFICATION_REQUESTS,
      auditLogs: DEMO_AUDIT_LOGS,

      completeOnboarding: () => set({ hasCompletedOnboarding: true }),

      login: async (email, password) => {
        const cleanEmail = email.trim().toLowerCase();
        if (isSupabaseConfigured && supabase) {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password,
          });
          if (error) return { ok: false, error: error.message };
          if (data.user) {
            set({ currentUserId: data.user.id });
            return { ok: true };
          }
        }

        const profile = get().profiles.find((p) => p.email.toLowerCase() === cleanEmail);
        if (!profile) {
          return { ok: false, error: 'No account found with this email address.' };
        }
        if (profile.isSuspended) {
          return { ok: false, error: 'This account has been suspended by campus moderation.' };
        }
        const expected = get().passwords[cleanEmail];
        if (expected && expected !== password) {
          return { ok: false, error: 'Incorrect password. Please try again.' };
        }
        set({ currentUserId: profile.id });
        return { ok: true };
      },

      loginDemo: (role = 'student') => {
        const id = role === 'admin' ? 'user-demo-admin' : 'user-demo-student';
        set({ currentUserId: id });
      },

      register: async (data) => {
        const cleanEmail = data.email.trim().toLowerCase();
        const exists = get().profiles.some((p) => p.email.toLowerCase() === cleanEmail);
        if (exists) {
          return { ok: false, error: 'An account with this email already exists.' };
        }

        const customName = data.customCollegeName?.trim();
        let college = get().colleges.find((c) => c.id === data.collegeId);
        if (data.collegeId === 'other' && customName) {
          college = {
            id: uid('col'),
            name: customName,
            shortName: customName,
            city: '',
          };
        }
        if (!college) {
          college = get().colleges[0];
        }
        const newId = uid('user');
        const matchesCollegeDomain =
          college.domain && cleanEmail.endsWith(`@${college.domain}`);

        if (isSupabaseConfigured && supabase) {
          const { error } = await supabase.auth.signUp({
            email: cleanEmail,
            password: data.password,
            options: {
              data: {
                full_name: data.fullName,
                college_id: college.id,
                course: data.course,
                academic_year: data.academicYear,
              },
            },
          });
          if (error) return { ok: false, error: error.message };
        }

        const newProfile: Profile = {
          id: newId,
          fullName: data.fullName.trim(),
          email: cleanEmail,
          avatarUrl: null,
          collegeId: college.id,
          collegeName: college.shortName,
          course: data.course.trim(),
          academicYear: data.academicYear,
          campus: data.campus?.trim() || '',
          bio: '',
          preferredCategories: [],
          verificationStatus: matchesCollegeDomain ? 'pending' : 'unverified',
          role: 'student',
          showProfilePublicly: true,
          notificationPrefs: { messages: true, offers: true, exchanges: true, reminders: true },
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          profiles: [...state.profiles, newProfile],
          passwords: { ...state.passwords, [cleanEmail]: data.password },
          currentUserId: newId,
          hasCompletedOnboarding: true,
        }));
        return { ok: true };
      },

      requestPasswordReset: (email) => {
        const cleanEmail = email.trim().toLowerCase();
        const exists = get().profiles.some((p) => p.email.toLowerCase() === cleanEmail);
        if (!exists) {
          return { ok: false, error: 'No account found with this email address.' };
        }
        set({ pendingResetEmail: cleanEmail });
        return { ok: true };
      },

      resetPassword: (newPassword) => {
        const email = get().pendingResetEmail;
        if (!email) return { ok: false, error: 'Reset session expired. Request a new link.' };
        set((state) => ({
          passwords: { ...state.passwords, [email]: newPassword },
          pendingResetEmail: null,
        }));
        return { ok: true };
      },

      changePassword: (current, next) => {
        const user = get().profiles.find((p) => p.id === get().currentUserId);
        if (!user) return { ok: false, error: 'Not signed in.' };
        const stored = get().passwords[user.email];
        if (stored && stored !== current) {
          return { ok: false, error: 'Current password is incorrect.' };
        }
        set((state) => ({
          passwords: { ...state.passwords, [user.email]: next },
        }));
        return { ok: true };
      },

      updateProfile: (patch) => {
        const uidCurr = get().currentUserId;
        if (!uidCurr) return;
        set((state) => ({
          profiles: state.profiles.map((p) =>
            p.id === uidCurr ? { ...p, ...patch } : p
          ),
          listings: state.listings.map((l) =>
            l.ownerId === uidCurr && patch.fullName
              ? { ...l, ownerName: patch.fullName }
              : l
          ),
        }));
      },

      submitVerification: (method, inviteCode) => {
        const user = get().profiles.find((p) => p.id === get().currentUserId);
        if (!user) return;
        const autoApproveInvite = method === 'invite_code' && inviteCode?.trim().toUpperCase() === 'REVALUE2026';
        const nextStatus = autoApproveInvite ? 'verified' : 'pending';

        const req: VerificationRequest = {
          id: uid('ver'),
          userId: user.id,
          userName: user.fullName,
          email: user.email,
          collegeName: user.collegeName,
          method,
          inviteCode: inviteCode?.trim(),
          status: nextStatus,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          profiles: state.profiles.map((p) =>
            p.id === user.id ? { ...p, verificationStatus: nextStatus } : p
          ),
          verificationRequests: [req, ...state.verificationRequests],
          notifications: [
            {
              id: uid('notif'),
              userId: user.id,
              type: 'verification',
              title: autoApproveInvite ? 'Student status verified!' : 'Verification submitted',
              body: autoApproveInvite
                ? 'Your invite code was accepted. Your Verified Student badge is now active.'
                : 'Your verification request is pending review by a campus moderator.',
              isRead: false,
              createdAt: new Date().toISOString(),
            },
            ...state.notifications,
          ],
        }));
      },

      logout: async () => {
        if (isSupabaseConfigured && supabase) {
          await supabase.auth.signOut();
        }
        set({ currentUserId: null });
      },

      deleteAccount: async () => {
        const userId = get().currentUserId;
        if (!userId) return;
        set((state) => ({
          profiles: state.profiles.map((p) =>
            p.id === userId
              ? {
                  ...p,
                  fullName: 'Deleted Student',
                  email: `deleted-${userId}@removed.local`,
                  bio: '',
                  avatarUrl: null,
                  isSuspended: true,
                }
              : p
          ),
          listings: state.listings.map((l) =>
            l.ownerId === userId ? { ...l, status: 'removed' } : l
          ),
          currentUserId: null,
        }));
      },

      createListing: (input) => {
        const user = get().profiles.find((p) => p.id === get().currentUserId);
        if (!user) return { ok: false, error: 'Please sign in first.' };

        const combinedText = `${input.title} ${input.description}`.toLowerCase();
        const flagged = PROHIBITED_KEYWORDS.find((kw) => combinedText.includes(kw));
        if (flagged) {
          return {
            ok: false,
            error: `This item cannot be listed because "${flagged}" violates Revalue community safety guidelines.`,
          };
        }

        const cat = get().categories.find((c) => c.id === input.categoryId) ?? get().categories[0];
        const now = new Date().toISOString();
        const newListing: Listing = {
          id: uid('lst'),
          ownerId: user.id,
          ownerName: user.fullName,
          ownerAvatar: user.avatarUrl,
          ownerVerification: user.verificationStatus,
          collegeId: user.collegeId,
          collegeName: user.collegeName,
          categoryId: cat.id,
          categoryName: cat.name,
          title: input.title.trim(),
          description: input.description.trim(),
          exchangeType: input.exchangeType,
          requestIntent: input.requestIntent,
          price: input.exchangeType === 'free' ? 0 : input.price ?? null,
          originalPrice: input.originalPrice ?? null,
          isNegotiable: input.isNegotiable,
          condition: input.condition,
          quantity: input.quantity,
          brand: input.brand?.trim(),
          desiredItem: input.desiredItem?.trim(),
          borrowingMinDays: input.borrowingMinDays,
          borrowingMaxDays: input.borrowingMaxDays,
          refundableDeposit: input.refundableDeposit ?? null,
          borrowingConditions: input.borrowingConditions?.trim(),
          pickupInstructions: input.pickupInstructions?.trim(),
          campusLocation: input.campusLocation.trim(),
          images: input.images,
          tags: input.tags ?? [],
          status: input.status ?? 'active',
          viewsCount: 0,
          isDemo: false,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          listings: [newListing, ...state.listings],
        }));
        return { ok: true, listing: newListing };
      },

      updateListing: (id, patch) => {
        const userId = get().currentUserId;
        const target = get().listings.find((l) => l.id === id);
        if (!target || target.ownerId !== userId) {
          return { ok: false, error: 'You can only edit your own listings.' };
        }
        set((state) => ({
          listings: state.listings.map((l) =>
            l.id === id ? { ...l, ...patch, updatedAt: new Date().toISOString() } : l
          ),
        }));
        return { ok: true };
      },

      deleteListing: (id) => {
        const userId = get().currentUserId;
        set((state) => ({
          listings: state.listings.filter((l) => !(l.id === id && l.ownerId === userId)),
        }));
      },

      setListingStatus: (id, status) => {
        set((state) => ({
          listings: state.listings.map((l) =>
            l.id === id ? { ...l, status, updatedAt: new Date().toISOString() } : l
          ),
        }));
      },

      repostListing: (id) => {
        set((state) => ({
          listings: state.listings.map((l) =>
            l.id === id
              ? { ...l, status: 'active', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
              : l
          ),
        }));
      },

      recordListingView: (id) => {
        set((state) => ({
          recentlyViewedIds: [id, ...state.recentlyViewedIds.filter((x) => x !== id)].slice(0, 10),
          listings: state.listings.map((l) =>
            l.id === id ? { ...l, viewsCount: l.viewsCount + 1 } : l
          ),
        }));
      },

      toggleSaveListing: (listingId) => {
        const userId = get().currentUserId;
        if (!userId) return;
        const current = get().savedIds[userId] ?? [];
        const exists = current.includes(listingId);
        const next = exists
          ? current.filter((id) => id !== listingId)
          : [listingId, ...current];
        set((state) => ({
          savedIds: { ...state.savedIds, [userId]: next },
        }));
      },

      addRecentSearch: (query) => {
        const clean = query.trim();
        if (!clean) return;
        set((state) => ({
          recentSearches: [clean, ...state.recentSearches.filter((q) => q.toLowerCase() !== clean.toLowerCase())].slice(0, 8),
        }));
      },

      saveSearch: (query) => {
        const clean = query.trim();
        if (!clean) return;
        set((state) => ({
          savedSearches: [
            { id: uid('srch'), query: clean, createdAt: new Date().toISOString() },
            ...state.savedSearches,
          ],
        }));
      },

      removeSavedSearch: (id) => {
        set((state) => ({
          savedSearches: state.savedSearches.filter((s) => s.id !== id),
        }));
      },

      startConversation: (listingId, otherUserId) => {
        const userId = get().currentUserId;
        if (!userId || userId === otherUserId) return null;

        const blocked = get().blockedUserIds[userId] ?? [];
        if (blocked.includes(otherUserId)) return null;

        const existing = get().conversations.find(
          (c) =>
            c.listingId === listingId &&
            c.participantIds.includes(userId) &&
            c.participantIds.includes(otherUserId)
        );
        if (existing) return existing;

        const listing = get().listings.find((l) => l.id === listingId);
        const other = get().profiles.find((p) => p.id === otherUserId);
        if (!listing || !other) return null;

        const newConv: Conversation = {
          id: uid('conv'),
          listingId,
          listingTitle: listing.title,
          listingImage: listing.images[0],
          listingExchangeType: listing.exchangeType,
          participantIds: [userId, otherUserId],
          otherUserId,
          otherUserName: other.fullName,
          otherUserAvatar: other.avatarUrl,
          otherUserVerified: other.verificationStatus,
          lastMessage: 'Conversation started',
          lastMessageAt: new Date().toISOString(),
          unreadCount: 0,
        };

        set((state) => ({
          conversations: [newConv, ...state.conversations],
        }));
        return newConv;
      },

      sendMessage: (conversationId, content, messageType = 'text', attachmentUrl = null) => {
        const userId = get().currentUserId;
        if (!userId || !content.trim()) return;
        const now = new Date().toISOString();
        const msg: Message = {
          id: uid('msg'),
          conversationId,
          senderId: userId,
          messageType,
          content: content.trim(),
          attachmentUrl,
          createdAt: now,
        };
        set((state) => ({
          messages: [...state.messages, msg],
          conversations: state.conversations.map((c) =>
            c.id === conversationId
              ? { ...c, lastMessage: content.trim(), lastMessageAt: now, isArchived: false }
              : c
          ),
        }));
      },

      markConversationRead: (conversationId) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId ? { ...c, unreadCount: 0 } : c
          ),
        }));
      },

      archiveConversation: (conversationId) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId ? { ...c, isArchived: !c.isArchived } : c
          ),
        }));
      },

      createOffer: (input) => {
        const user = get().profiles.find((p) => p.id === get().currentUserId);
        const listing = get().listings.find((l) => l.id === input.listingId);
        if (!user || !listing) return { ok: false, error: 'Listing not found.' };
        if (listing.ownerId === user.id) {
          return { ok: false, error: 'You cannot make an offer on your own listing.' };
        }

        const conv = get().startConversation(listing.id, listing.ownerId);
        if (!conv) return { ok: false, error: 'Cannot message this user.' };

        const now = new Date().toISOString();
        const offer: Offer = {
          id: uid('off'),
          listingId: listing.id,
          listingTitle: listing.title,
          senderId: user.id,
          senderName: user.fullName,
          receiverId: listing.ownerId,
          receiverName: listing.ownerName,
          conversationId: conv.id,
          exchangeType: listing.exchangeType,
          offeredPrice: input.offeredPrice ?? null,
          proposedStartDate: input.proposedStartDate ?? null,
          proposedReturnDate: input.proposedReturnDate ?? null,
          offeredListingId: input.offeredListingId ?? null,
          offeredListingTitle: input.offeredListingTitle ?? null,
          message: input.message?.trim(),
          status: 'pending',
          createdAt: now,
          updatedAt: now,
        };

        const summaryText =
          listing.exchangeType === 'sell'
            ? `Sent an offer of ₹${input.offeredPrice ?? 0}`
            : listing.exchangeType === 'lend'
            ? `Requested to borrow (${input.proposedStartDate} to ${input.proposedReturnDate})`
            : listing.exchangeType === 'swap'
            ? `Proposed a swap: ${input.offeredListingTitle || 'Item'}`
            : 'Requested this free item';

        const sysMsg: Message = {
          id: uid('msg'),
          conversationId: conv.id,
          senderId: user.id,
          messageType: 'offer',
          content: `${summaryText}${input.message ? ` — "${input.message}"` : ''}`,
          offerId: offer.id,
          createdAt: now,
        };

        const notif: AppNotification = {
          id: uid('notif'),
          userId: listing.ownerId,
          type: 'offer',
          title: `New ${listing.exchangeType} request`,
          body: `${user.fullName}: ${summaryText} on ${listing.title}`,
          relatedId: conv.id,
          relatedRoute: `/chat/${conv.id}`,
          isRead: false,
          createdAt: now,
        };

        set((state) => ({
          offers: [offer, ...state.offers],
          messages: [...state.messages, sysMsg],
          conversations: state.conversations.map((c) =>
            c.id === conv.id ? { ...c, lastMessage: summaryText, lastMessageAt: now } : c
          ),
          notifications: [notif, ...state.notifications],
        }));

        return { ok: true, offer, conversationId: conv.id };
      },

      respondToOffer: (offerId, action, counterPrice) => {
        const userId = get().currentUserId;
        const offer = get().offers.find((o) => o.id === offerId);
        if (!offer || !userId) return;
        const listing = get().listings.find((l) => l.id === offer.listingId);
        const now = new Date().toISOString();

        let createdExchange: Exchange | null = null;
        if (action === 'accepted' && listing) {
          createdExchange = {
            id: uid('exc'),
            listingId: listing.id,
            listingTitle: listing.title,
            listingImage: listing.images[0],
            initiatorId: offer.senderId,
            initiatorName: offer.senderName,
            ownerId: offer.receiverId,
            ownerName: offer.receiverName,
            acceptedOfferId: offer.id,
            exchangeType: offer.exchangeType,
            agreedPrice: offer.offeredPrice ?? listing.price ?? 0,
            agreedTerms:
              offer.exchangeType === 'lend'
                ? `Borrow ${offer.proposedStartDate ?? ''} to ${offer.proposedReturnDate ?? ''}`
                : offer.exchangeType === 'swap'
                ? `Swap for ${offer.offeredListingTitle ?? 'proposed item'}`
                : offer.exchangeType === 'free'
                ? 'Free community giveaway'
                : `Agreed price: ₹${offer.offeredPrice ?? listing.price ?? 0}`,
            pickupLocation: listing.campusLocation,
            dueDate: offer.proposedReturnDate ?? null,
            status: 'agreement_accepted',
            initiatorConfirmed: false,
            ownerConfirmed: false,
            createdAt: now,
          };
        }

        const statusMsg: Message = {
          id: uid('msg'),
          conversationId: offer.conversationId,
          senderId: userId,
          messageType: 'system',
          content:
            action === 'accepted'
              ? 'Offer accepted! Exchange created — schedule meetup and confirm handover.'
              : action === 'countered'
              ? `Counteroffer proposed: ₹${counterPrice ?? 0}`
              : `Offer ${action}.`,
          createdAt: now,
        };

        set((state) => ({
          offers: state.offers.map((o) =>
            o.id === offerId
              ? {
                  ...o,
                  status: action,
                  offeredPrice: action === 'countered' && counterPrice !== undefined ? counterPrice : o.offeredPrice,
                  updatedAt: now,
                }
              : o
          ),
          exchanges: createdExchange ? [createdExchange, ...state.exchanges] : state.exchanges,
          listings:
            action === 'accepted' && listing
              ? state.listings.map((l) =>
                  l.id === listing.id ? { ...l, status: 'reserved' } : l
                )
              : state.listings,
          messages: [...state.messages, statusMsg],
          notifications: [
            {
              id: uid('notif'),
              userId: offer.senderId === userId ? offer.receiverId : offer.senderId,
              type: action === 'accepted' ? 'offer_accepted' : 'offer_rejected',
              title: `Offer ${action}`,
              body: `Your request for ${offer.listingTitle} was ${action}.`,
              relatedId: createdExchange ? createdExchange.id : offer.conversationId,
              relatedRoute: createdExchange ? `/exchange/${createdExchange.id}` : `/chat/${offer.conversationId}`,
              isRead: false,
              createdAt: now,
            },
            ...state.notifications,
          ],
        }));
      },

      scheduleExchange: (exchangeId, scheduledAt, pickupLocation) => {
        set((state) => ({
          exchanges: state.exchanges.map((e) =>
            e.id === exchangeId
              ? {
                  ...e,
                  scheduledAt,
                  pickupLocation: pickupLocation?.trim() || e.pickupLocation,
                  status: 'exchange_scheduled',
                }
              : e
          ),
        }));
      },

      confirmHandover: (exchangeId) => {
        const userId = get().currentUserId;
        const exc = get().exchanges.find((e) => e.id === exchangeId);
        if (!exc || !userId) return;

        const isInitiator = exc.initiatorId === userId;
        const isOwner = exc.ownerId === userId;
        if (!isInitiator && !isOwner) return;

        const nextInit = isInitiator ? true : exc.initiatorConfirmed;
        const nextOwner = isOwner ? true : exc.ownerConfirmed;
        const bothDone = nextInit && nextOwner;
        const nextStatus = bothDone
          ? exc.exchangeType === 'lend'
            ? 'in_progress'
            : 'completed'
          : 'awaiting_handover';

        set((state) => ({
          exchanges: state.exchanges.map((e) =>
            e.id === exchangeId
              ? {
                  ...e,
                  initiatorConfirmed: nextInit,
                  ownerConfirmed: nextOwner,
                  status: nextStatus,
                  completedAt: nextStatus === 'completed' ? new Date().toISOString() : e.completedAt,
                }
              : e
          ),
          listings:
            nextStatus === 'completed'
              ? state.listings.map((l) =>
                  l.id === exc.listingId ? { ...l, status: 'completed' } : l
                )
              : state.listings,
        }));
      },

      requestBorrowReturn: (exchangeId) => {
        set((state) => ({
          exchanges: state.exchanges.map((e) =>
            e.id === exchangeId ? { ...e, returnRequested: true } : e
          ),
        }));
      },

      confirmBorrowReturn: (exchangeId) => {
        const exc = get().exchanges.find((e) => e.id === exchangeId);
        if (!exc) return;
        set((state) => ({
          exchanges: state.exchanges.map((e) =>
            e.id === exchangeId
              ? {
                  ...e,
                  returnConfirmed: true,
                  status: 'completed',
                  completedAt: new Date().toISOString(),
                }
              : e
          ),
          listings: state.listings.map((l) =>
            l.id === exc.listingId ? { ...l, status: 'active' } : l
          ),
        }));
      },

      cancelExchange: (exchangeId) => {
        const exc = get().exchanges.find((e) => e.id === exchangeId);
        if (!exc) return;
        set((state) => ({
          exchanges: state.exchanges.map((e) =>
            e.id === exchangeId ? { ...e, status: 'cancelled' } : e
          ),
          listings: state.listings.map((l) =>
            l.id === exc.listingId ? { ...l, status: 'active' } : l
          ),
        }));
      },

      submitReview: (exchangeId, rating, comment) => {
        const user = get().profiles.find((p) => p.id === get().currentUserId);
        const exc = get().exchanges.find((e) => e.id === exchangeId);
        if (!user || !exc) return { ok: false, error: 'Exchange not found.' };
        if (exc.status !== 'completed') {
          return { ok: false, error: 'Reviews can only be left after exchange completion.' };
        }
        const already = get().reviews.some(
          (r) => r.exchangeId === exchangeId && r.reviewerId === user.id
        );
        if (already) {
          return { ok: false, error: 'You have already reviewed this exchange.' };
        }
        const revieweeId = exc.initiatorId === user.id ? exc.ownerId : exc.initiatorId;
        const review: Review = {
          id: uid('rev'),
          exchangeId,
          reviewerId: user.id,
          reviewerName: user.fullName,
          reviewerAvatar: user.avatarUrl,
          revieweeId,
          rating,
          comment: comment?.trim(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          reviews: [review, ...state.reviews],
        }));
        return { ok: true };
      },

      markNotificationRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, isRead: true } : n
          ),
        }));
      },

      markAllNotificationsRead: () => {
        const userId = get().currentUserId;
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.userId === userId ? { ...n, isRead: true } : n
          ),
        }));
      },

      reportContent: (input) => {
        const user = get().profiles.find((p) => p.id === get().currentUserId);
        if (!user) return;
        const report: ReportItem = {
          id: uid('rep'),
          reporterId: user.id,
          reporterName: user.fullName,
          targetType: input.targetType,
          targetId: input.targetId,
          targetTitle: input.targetTitle,
          reason: input.reason,
          details: input.details?.trim(),
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          reports: [report, ...state.reports],
        }));
      },

      blockUser: (targetUserId) => {
        const userId = get().currentUserId;
        if (!userId || userId === targetUserId) return;
        const current = get().blockedUserIds[userId] ?? [];
        if (current.includes(targetUserId)) return;
        set((state) => ({
          blockedUserIds: {
            ...state.blockedUserIds,
            [userId]: [...current, targetUserId],
          },
        }));
      },

      unblockUser: (targetUserId) => {
        const userId = get().currentUserId;
        if (!userId) return;
        const current = get().blockedUserIds[userId] ?? [];
        set((state) => ({
          blockedUserIds: {
            ...state.blockedUserIds,
            [userId]: current.filter((id) => id !== targetUserId),
          },
        }));
      },

      adminReviewVerification: (requestId, decision) => {
        const admin = get().profiles.find((p) => p.id === get().currentUserId);
        if (!admin || admin.role !== 'admin') return;
        const req = get().verificationRequests.find((r) => r.id === requestId);
        if (!req) return;
        set((state) => ({
          verificationRequests: state.verificationRequests.map((r) =>
            r.id === requestId ? { ...r, status: decision } : r
          ),
          profiles: state.profiles.map((p) =>
            p.id === req.userId ? { ...p, verificationStatus: decision } : p
          ),
          listings: state.listings.map((l) =>
            l.ownerId === req.userId ? { ...l, ownerVerification: decision } : l
          ),
          auditLogs: [
            {
              id: uid('aud'),
              adminId: admin.id,
              adminName: admin.fullName,
              action: decision === 'verified' ? 'VERIFIED_USER' : 'REJECTED_VERIFICATION',
              targetType: 'verification_request',
              targetId: requestId,
              details: `${decision} verification for ${req.userName}`,
              createdAt: new Date().toISOString(),
            },
            ...state.auditLogs,
          ],
        }));
      },

      adminToggleSuspendUser: (userId) => {
        const admin = get().profiles.find((p) => p.id === get().currentUserId);
        if (!admin || admin.role !== 'admin') return;
        const target = get().profiles.find((p) => p.id === userId);
        if (!target) return;
        const nextSuspended = !target.isSuspended;
        set((state) => ({
          profiles: state.profiles.map((p) =>
            p.id === userId ? { ...p, isSuspended: nextSuspended } : p
          ),
          auditLogs: [
            {
              id: uid('aud'),
              adminId: admin.id,
              adminName: admin.fullName,
              action: nextSuspended ? 'SUSPENDED_USER' : 'RESTORED_USER',
              targetType: 'profile',
              targetId: userId,
              details: `${nextSuspended ? 'Suspended' : 'Restored'} ${target.fullName}`,
              createdAt: new Date().toISOString(),
            },
            ...state.auditLogs,
          ],
        }));
      },

      adminSetListingStatus: (listingId, status, reason) => {
        const admin = get().profiles.find((p) => p.id === get().currentUserId);
        if (!admin || admin.role !== 'admin') return;
        set((state) => ({
          listings: state.listings.map((l) =>
            l.id === listingId ? { ...l, status } : l
          ),
          auditLogs: [
            {
              id: uid('aud'),
              adminId: admin.id,
              adminName: admin.fullName,
              action: status === 'removed' ? 'REMOVED_LISTING' : 'UPDATED_LISTING_STATUS',
              targetType: 'listing',
              targetId: listingId,
              details: reason || `Set listing status to ${status}`,
              createdAt: new Date().toISOString(),
            },
            ...state.auditLogs,
          ],
        }));
      },

      adminResolveReport: (reportId, status, note) => {
        const admin = get().profiles.find((p) => p.id === get().currentUserId);
        if (!admin || admin.role !== 'admin') return;
        set((state) => ({
          reports: state.reports.map((r) =>
            r.id === reportId ? { ...r, status, resolutionNote: note } : r
          ),
          auditLogs: [
            {
              id: uid('aud'),
              adminId: admin.id,
              adminName: admin.fullName,
              action: 'RESOLVED_REPORT',
              targetType: 'report',
              targetId: reportId,
              details: note || `Marked report as ${status}`,
              createdAt: new Date().toISOString(),
            },
            ...state.auditLogs,
          ],
        }));
      },

      adminAddCategory: (name, icon) => {
        const admin = get().profiles.find((p) => p.id === get().currentUserId);
        if (!admin || admin.role !== 'admin' || !name.trim()) return;
        const slug = name.trim().toLowerCase().replace(/\s+/g, '-');
        set((state) => ({
          categories: [
            ...state.categories,
            { id: uid('cat'), name: name.trim(), slug, icon: icon || 'cube-outline', isActive: true },
          ],
        }));
      },

      adminToggleCategory: (categoryId) => {
        const admin = get().profiles.find((p) => p.id === get().currentUserId);
        if (!admin || admin.role !== 'admin') return;
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === categoryId ? { ...c, isActive: !c.isActive } : c
          ),
        }));
      },
    }),
    {
      name: 'revalue-app-storage-v3',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        currentUserId: state.currentUserId,
        profiles: state.profiles,
        passwords: state.passwords,
        listings: state.listings,
        savedIds: state.savedIds,
        recentlyViewedIds: state.recentlyViewedIds,
        recentSearches: state.recentSearches,
        savedSearches: state.savedSearches,
        conversations: state.conversations,
        messages: state.messages,
        offers: state.offers,
        exchanges: state.exchanges,
        reviews: state.reviews,
        notifications: state.notifications,
        blockedUserIds: state.blockedUserIds,
        reports: state.reports,
        verificationRequests: state.verificationRequests,
        auditLogs: state.auditLogs,
        categories: state.categories,
      }),
    }
  )
);

export function useCurrentUser(): Profile | null {
  const currentUserId = useAppStore((s) => s.currentUserId);
  const profiles = useAppStore((s) => s.profiles);
  return profiles.find((p) => p.id === currentUserId) ?? null;
}
