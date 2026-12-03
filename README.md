<p align="center">
  <img src="assets/revalue-logo.png" alt="Revalue logo" width="180" />
</p>

<h1 align="center">Revalue</h1>

<p align="center">
  <strong>Give things a second life.</strong><br />
  A student community marketplace for buying, selling, borrowing, lending, swapping and giving away useful items.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Project-Concept%20%26%20Development-13AF7C" alt="Project status" />
  <img src="https://img.shields.io/badge/Platform-Mobile%20First-1A8CB0" alt="Mobile first" />
  <img src="https://img.shields.io/badge/Focus-Student%20Community-FDAF28" alt="Student community" />
</p>

---

## About Revalue

Revalue is a student-focused marketplace concept designed to make it easier for people within a college or university community to find, exchange and reuse useful items.

Students often have books, electronics, hostel essentials, furniture and other products they no longer need, while someone nearby may be looking for the same thing. Revalue aims to connect these students through one community-oriented platform.

Instead of limiting the experience to buying and selling, Revalue brings six exchange modes together:

- **Buy** — Find useful items listed by other students.
- **Sell** — Give unused products a new owner.
- **Borrow** — Access an item for a limited period instead of purchasing it.
- **Lend** — Make useful belongings available to other students.
- **Swap** — Exchange one item for another.
- **Free / Donate** — Pass on items that someone else can use.

The goal is to encourage affordability, convenient peer-to-peer exchange, reuse and stronger campus communities.

## The Problem

Students regularly need affordable products for classes, projects and hostel life. At the same time, usable items often remain unused, are difficult to pass on, or are discarded when students move between semesters, hostels or cities.

Existing buying and selling channels may not be organised around a student's own campus or the different ways students want to exchange items.

## The Revalue Approach

Revalue proposes a campus-oriented space where students can discover listings, connect with one another, discuss terms and coordinate an exchange. The platform is intended to support both monetary and non-monetary exchanges.

A typical journey looks like this:

1. **Join** — Create an account and connect with a student community.
2. **Discover** — Browse or search listings by category and exchange type.
3. **Connect** — Contact the owner or requester and discuss details.
4. **Agree** — Negotiate a price, borrowing period or swap arrangement.
5. **Exchange** — Coordinate a handover and confirm completion.
6. **Review** — Share feedback and help build a trusted community.
7. **Repeat** — List, borrow, lend, swap or pass on another item.

## Key Features and Product Scope

| Area | Intended Capabilities |
|---|---|
| Onboarding & Accounts | Splash screen, onboarding, registration, login, password recovery and profile setup |
| Student Community | College selection, student verification workflow and campus context |
| Marketplace | Home feed, categories, search, filters, sorting and product details |
| Listings | Create, edit, save and manage listings with photos and exchange-specific details |
| Exchange Modes | Buy, sell, borrow, lend, swap and free / donate |
| Offers | Price offers, counteroffers, borrowing requests, swap proposals and giveaway requests |
| Messaging | Conversations linked to listings and exchange discussions |
| Exchange Management | Agreement details, handover confirmation, borrowing due dates and return tracking |
| Trust & Safety | Reviews, reporting, blocking, community guidelines and moderation workflows |
| Account & Settings | Profile management, notifications, privacy, support, logout and account deletion |
| Administration | User verification, listing moderation, report handling and audit records |

> **Project Status:** Revalue is a concept-stage project under development. The capabilities above describe the intended product scope; they should not be interpreted as confirmation that every feature is already implemented, deployed or tested. Revalue is not presented here as a launched service, and no real transactions or completed pilot are claimed.

## Brand Identity

The Revalue identity uses a stylised **R** combined with circular, directional arrows to represent exchange, movement and giving products another life.

### Colour Palette

| Colour | Hex Code | Intended Use |
|---|---|---|
| Primary Green | `#13AF7C` | Primary actions and key brand elements |
| Secondary Blue | `#1A8CB0` | Supporting actions and informational elements |
| Accent Yellow | `#FDAF28` | Highlights and small accents |
| Deep Teal | `#17434A` | Strong headings and dark elements |
| Background | `#F7FAF9` | Main application background |
| Surface | `#FFFFFF` | Cards and input surfaces |
| Primary Text | `#202B33` | Main text |
| Secondary Text | `#69777D` | Supporting text |

**Design Direction:** Mobile-first, clean, approachable and community-oriented. The interface should use clear information hierarchy, consistent spacing, accessible contrast and restrained use of brand colours.

## Proposed Technology Stack

| Layer | Technology |
|---|---|
| Mobile Application | React Native + Expo |
| Language | TypeScript |
| Navigation | Expo Router |
| Backend Services | Supabase |
| Authentication | Supabase Auth |
| Database | PostgreSQL through Supabase |
| File Storage | Supabase Storage |
| Realtime Features | Supabase Realtime |
| Forms & Validation | React Hook Form + Zod |
| Server State | TanStack Query |
| Client State | Zustand |

> This is the proposed technology stack. Check the repository's dependencies and implementation before treating every technology in this table as configured.

## Getting Started

The following instructions apply to an Expo + React Native repository using npm. Adjust them if the generated project uses a different package manager or setup.

### Prerequisites

- Node.js (current LTS version recommended)
- npm
- Git
- Expo Go on a compatible device, or an Android / iOS simulator
- A Supabase project if the backend integration is enabled

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd <your-project-folder>
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

If the project uses Supabase, create a `.env` file in the project root:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_or_publishable_key
```

Use the public client key intended for application use.

**Never put a Supabase service-role key or other secret in a client-side environment variable.**

### 4. Configure Supabase

If Supabase is part of the current implementation:

1. Create a Supabase project.
2. Configure the authentication providers used by the app.
3. Apply the database migrations included in the repository, if available.
4. Enable and review Row Level Security (RLS) policies.
5. Create the required Storage buckets and access policies.
6. Add the project URL and public client key to `.env`.

Do not assume that tables, migrations, storage buckets or policies exist until they have been created and verified in the Supabase project.

### 5. Run the Application

```bash
npx expo start
```

Follow the Expo CLI instructions to open the app on a device or simulator. Use the command supported by the repository if its scripts differ.

## Security and Privacy Considerations

A student marketplace involves interactions between people who may not know one another. The product should be designed with privacy and safety in mind.

- Restrict access to private profile and account information.
- Ensure only conversation participants can read their messages.
- Ensure users can edit only their own eligible listings.
- Protect offers and exchange records with participant-based permissions.
- Enforce admin permissions on the backend, not only in the interface.
- Validate uploads by file type and size.
- Provide user and listing reporting and blocking workflows.
- Do not expose service-role keys or other backend secrets in the app.
- Encourage users to meet in appropriate public locations and verify items before handover.

Revalue is intended to facilitate discovery and coordination. This project description does not imply that the platform guarantees a user's identity, product condition, payment or transaction outcome.

## Development Roadmap

- [ ] Finalise core user flows and information architecture
- [ ] Implement authentication and student profile setup
- [ ] Build marketplace home, search and category discovery
- [ ] Implement listing creation for all exchange modes
- [ ] Add offers, counteroffers and swap / borrowing requests
- [ ] Implement listing-linked messaging
- [ ] Add exchange lifecycle and handover confirmation
- [ ] Add borrowing return tracking
- [ ] Implement reviews, reporting and blocking
- [ ] Build moderation and admin workflows
- [ ] Complete accessibility, security and end-to-end testing
- [ ] Prepare a pilot with a clearly defined student community

## Contributing

Revalue is being developed as a startup project. Before proposing changes, please open an issue describing the problem or feature and its expected behaviour. Keep pull requests focused and include relevant screenshots or testing notes when they affect the user experience.

Contribution availability and repository permissions may depend on the project's maintainer settings.

## License

No open-source license has been specified for this repository yet. Unless a license is added, all rights remain with the project owner and reuse, distribution or modification should not be assumed to be permitted.

---

<p align="center">
  <strong>Revalue — Give things a second life.</strong><br />
  <sub>Discover value. Share more. Waste less.</sub>
</p>
