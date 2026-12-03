# Revalue — Student Community Marketplace

**Give things a second life.**  
Buy less when you can borrow. Share what you no longer need. Find value within your community.

Revalue is a mobile-first web, iOS, and Android application built with **Expo (SDK 58)**, **React Native**, **Expo Router**, **TypeScript**, **Zustand**, **TanStack Query**, **React Hook Form + Zod**, and **Supabase**.

---

## Features

- **Onboarding & Authentication**: Splash screen, 3-step onboarding, Login, Sign up with Zod validation, Forgot/Reset Password, College Verification (institutional email, invite code `REVALUE2026`, or moderator approval), and Complete Profile.
- **6 Exchange Modes**: Buy, Sell, Borrow, Lend, Swap, and Free / Donate (plus Wanted requests).
- **Discovery & Search**: Home feed with rule-based recommendations, Explore with keyword search, 12 categories, exchange-type chips, price/condition/availability filters, sorting, and saved searches.
- **5-Step Listing Creation**: Exchange type, multi-photo uploader (up to 5 images with cover selection), product details, exchange-specific terms, review & publish/draft.
- **Offers, Real-Time Chat & Exchanges**: Send/accept/decline/counter/withdraw offers, real-time messaging, schedule campus meetups, dual-party handover confirmation, borrowing return tracking, and post-completion 1–5 star reviews.
- **Safety, Settings & Admin Panel**: Report listings/users, block/unblock users, prohibited keyword guardrails, notification preferences, logout & account deletion, and a role-protected Admin & Moderation panel with audit logs.
- **Local Demo Mode**: Works out of the box without Supabase credentials using clearly labelled sample campus data and demo student/admin accounts persisted locally.

---

## Quick Start (Mobile Web, Android & iOS)

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables** (optional — leave empty for Local Demo Mode):
   ```bash
   cp .env.example .env
   ```
   Fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` to connect to your Supabase project.

3. **Run the app**:
   ```bash
   npx expo start --web      # Mobile Web (recommended for browser preview)
   npx expo start            # Interactive dev server (Android / iOS / Web)
   ```

4. **Build static web bundle**:
   ```bash
   npx expo export --platform web
   ```

---

## Supabase Setup (Production / Live Backend)

1. Create a new project at [supabase.com](https://supabase.com).
2. Run the SQL migrations in order via the Supabase SQL Editor or CLI:
   - `supabase/migrations/0001_initial_schema.sql` — 20 relational tables, indexes, and Row Level Security (RLS) policies.
   - `supabase/migrations/0002_storage_and_realtime.sql` — `listing-images`, `avatars`, and `chat-attachments` storage buckets with MIME/size limits, plus Realtime publications.
3. Add `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` to `.env` (never commit `.env` or expose `service_role` keys).

---

## Verification & Testing Commands

```bash
npx tsc --noEmit     # TypeScript typecheck
npx expo lint        # ESLint check
npx expo-doctor      # Expo SDK dependency check
```

## Known Limitations Requiring External Credentials

- Live multi-device sync, PostgreSQL persistence, and Realtime push updates require `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
- Google OAuth requires `EXPO_PUBLIC_GOOGLE_*_CLIENT_ID` configuration in Supabase Auth.
- Remote push notifications require `EXPO_PUBLIC_EAS_PROJECT_ID` and a development build (`eas build`).
