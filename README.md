# Christmas Wonderland — Secret Santa Game

A full-stack **Next.js (App Router) + TypeScript + MongoDB Atlas** Secret Santa application migrated from the existing Christmas Wonderland UI and configured for **Netlify** deployment.

## Features

- **Preserved Christmas Wonderland UI**: Midnight navy (`#071326`), gold (`#e2c58c`), crimson (`#a72832`), evergreen (`#103a37`), Playfair Display + DM Sans, snowfall animation, interactive Christmas tree, snow globe, gift boxes, countdown timer, and Web Audio music dock.
- **Registration (22–25 December)**: One-time registration with Full Name, Password, and Confirm Password, Zod validation, duplicate prevention (`normalizedName` unique index), bcrypt password hashing, and automatic open/close enforcement.
- **Authentication & Security**: HTTP-only signed JWT session cookies (`jose`), bcrypt hashing (`bcryptjs`), route-protection middleware (`/dashboard` and `/admin`), role-based authorization, and auth rate limiting.
- **Fair Secret Santa Draw (Server-Side)**: Single-cycle CSPRNG derangement algorithm (`crypto.randomInt`) guaranteeing zero self-assignments and a 1-to-1 bijection across all participants. Protected by atomic locking + MongoDB transactions (with standalone MongoDB fallback).
- **Secret Santa Reveal (24 December)**: Animated festive gift-box reveal on `/dashboard`. Each participant can reveal their own assignment only once from the UI, and refreshing never generates a new assignment.
- **Admin Dashboard (`/admin`)**: View registered participants, monitor registration status, manually close/reopen registration, generate locked assignments, start the reveal event, and view the complete match list.

## Project Structure

```text
src/
├── app/
│   ├── page.tsx                  # Christmas Wonderland home + live registration status
│   ├── register/page.tsx         # Participant registration
│   ├── login/page.tsx            # Participant & Admin login
│   ├── dashboard/page.tsx        # Protected participant reveal dashboard
│   ├── admin/page.tsx            # Protected organizer admin console
│   ├── layout.tsx                # Root layout (fonts, Snowfall, MusicDock)
│   ├── globals.css               # Migrated Christmas Wonderland styles
│   └── api/
│       ├── event/status/         # Public event status
│       ├── auth/                 # register, login, admin-login, logout, me
│       ├── santa/                # status, reveal
│       └── admin/                # overview, close/open registration, generate, start reveal
├── components/
│   ├── auth/                     # RegisterForm, LoginForm
│   ├── christmas/                # Snowfall, MusicDock, Countdown, WonderlandHome
│   ├── common/                   # SiteHeader, SiteFooter
│   └── dashboard/                # SantaDashboard, AdminDashboard
├── lib/                          # env, mongodb, auth, session, rateLimit
├── models/                       # User, Event, Assignment (Mongoose)
├── services/                     # event, auth, registration, secretSanta
├── utils/                        # assignment (derangement), validation (Zod)
├── types/                        # Shared TypeScript DTOs
└── middleware.ts                 # Protects /dashboard and /admin routes
```

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example`:
   ```bash
   cp .env.example .env.local
   ```

3. Generate your admin password bcrypt hash:
   ```bash
   npm run hash-password "YourStrongAdminPassword"
   ```
   Copy the output `ADMIN_PASSWORD_HASH=...` into `.env.local`.

4. Configure `MONGODB_URI`, `MONGODB_DB_NAME`, and `SESSION_SECRET` in `.env.local`. Set the event dates in `.env.local` to customize the schedule. Blank dates use the app's defaults for the current year.

5. Run the development server:
   ```bash
   npm run dev
   ```

6. Verify typecheck & production build:
   ```bash
   npm run typecheck
   npm run build
   ```

## Netlify Deployment

1. Push the repository to GitHub (`.env*` files are gitignored).
2. Import the project in **Netlify**.
3. Netlify reads `netlify.toml` automatically (`npm run build`, publish `.next`, `@netlify/plugin-nextjs`).
4. Add all variables from `.env.example` in **Site Settings → Environment Variables**.
5. Trigger a deploy.

## Environment Variables

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `MONGODB_DB_NAME` | Database name (default: `secret_santa`) |
| `SESSION_SECRET` | Random secret (32+ chars) for signing HTTP-only session cookies |
| `ADMIN_USERNAME` | Admin login username |
| `ADMIN_PASSWORD_HASH` | Bcrypt hash generated via `npm run hash-password` |
| `EVENT_NAME` | Display name for the event |
| `EVENT_KEY` | Unique key for the active event document |
| `REGISTRATION_START` | ISO 8601 date/time when registration opens |
| `REGISTRATION_END` | ISO 8601 date/time when registration closes |
| `REVEAL_START` | ISO 8601 date/time when reveal opens |
| `REVEAL_END` | ISO 8601 date/time when reveal ends |
