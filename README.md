# CareSync Client

Next.js App Router frontend for **CareSync** — a healthcare specialist discovery, appointment booking, and clinic management platform.

## Features

- **Public Website**: Homepage with doctor search, featured verified doctors, active departments, live trust metrics & verified reviews, how it works, about, contact, and terms/privacy pages.
- **Doctor Discovery**: Server-filtered catalog supporting search, department, location/city, min/max fee, sorting, and pagination synced with URL query parameters.
- **Doctor Profiles & Booking**: Detailed profile pages with live available slots, Save/Unsave specialist button, patient reviews, and real atomic appointment booking.
- **AI Health Assistant**: Connected to the backend Google Gemini assistant (`/api/v1/assistant/*`) with safety disclaimers, department recommendations, and saved conversation history for signed-in users.
- **Authentication**: Better Auth (`@better-auth/mongo-adapter` + JWT plugin), email/password registration and login, conditional Google OAuth when configured, blocked-user checks, and role-based dashboard routing.
- **Patient Dashboard**: Overview, appointments management (pay via SSLCommerz, cancel eligible visits, submit reviews for completed visits), payment history with real server-generated PDFKit invoice downloads, saved doctors, and profile settings with ImgBB photo uploads.
- **Doctor / Operator Dashboard**: Overview, appointment queue (confirm/reject/complete), schedule & slot management (create/edit/block/delete), practice analytics, and doctor profile editing.
- **Admin Dashboard**: Overview & live metrics, user management (search/filter/role/block), doctor verification (approve/reject/suspend/reactivate), department management, appointment oversight, payment transaction oversight (with PDF invoice download), and growth/revenue analytics.
- **Light & Dark Theme**: Powered by `next-themes` with responsive mobile-friendly layouts.

## Tech Stack

- Next.js 16 (App Router, Turbopack)
- TypeScript
- Tailwind CSS v4 & shadcn/ui
- Motion (`motion`)
- Lucide Icons
- Sonner notifications
- Better Auth (MongoDB adapter + JWT plugin)

## Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
MONGODB_URI=
DATABASE=CareSync
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
IMGBB_API_KEY=
```

> `BETTER_AUTH_SECRET`, `MONGODB_URI`, and `DATABASE` must match `caresync-server`. Keep `GOOGLE_CLIENT_SECRET` and `IMGBB_API_KEY` server-only (never prefix with `NEXT_PUBLIC_`).

## Development & Verification Commands

```bash
npm install
npm run dev    # Start dev server at http://localhost:3000
npm run lint   # Run ESLint
npm run build  # Production build
npm start      # Run production server
```

## Demo Accounts

Create accounts via `/register`:
- **Patient** or **Operator / Doctor** accounts can be registered publicly.
- **Admin** accounts cannot be registered publicly; assign `role: "admin"` directly in MongoDB (`users` collection) or promote via an existing admin account.
