 
# CareSync — Next-Gen Telehealth & Specialist Care Booking Platform

CareSync is a modern, full-stack telehealth and specialist care booking platform designed to make healthcare more accessible, organized, and convenient. Patients can discover verified medical specialists, explore medical departments, book consultations, make secure payments, and receive AI-assisted health guidance through a unified healthcare platform.

## 🌐 Live Deployment

- **Live Website:** https://care-sync-bd.vercel.app/
- **Client Repository:** [GitHub Client Repository](https://github.com/sazidbinmostafa/CareSync)
- **Server Repository:** [GitHub Server Repository](https://github.com/sazidbinmostafa/care-sync-server)
- **Explanation Video:** caresync-explanation-video.mp4

## ✨ Key Features

### 1. Public Website
- Modern, responsive healthcare landing page.
- Animated hero section with specialist search.
- Featured medical specialists.
- Browse doctors by department and specialization.
- Comprehensive specialist directory.
- Doctor profiles with qualifications, experience, consultation fees, and availability.
- About Us and Contact pages.
- Responsive navigation and footer.

### 2. Authentication & Authorization
- Email and password authentication using Better Auth.
- Google OAuth integration (when configured).
- Role-based registration for Patients and Medical Professionals.
- Admin accounts managed separately.
- Protected routes and role-specific dashboards.
- User profile management.
- Authentication-aware navigation and session handling.

### 3. Patient Features
- Search and explore medical specialists.
- Filter doctors by department and other available criteria.
- View specialist profiles and available consultation slots.
- Book appointments and proceed to payment.
- Track appointment status.
- View appointment history.
- Review payment history and invoices.
- Save preferred specialists.
- Access the AI Health Assistant.

### 4. Doctor / Operator Dashboard
- Dashboard overview with appointment statistics.
- Manage professional profile.
- Manage consultation availability and schedules.
- View and manage appointments.
- Monitor patient queues.
- Review appointment analytics and earnings.
- Responsive dashboard interface.
- Light and dark theme support.

### 5. Admin Dashboard
- Platform overview and analytics.
- Manage registered users.
- Review doctor verification applications.
- Manage medical departments.
- Monitor appointments and transactions.
- Block or reactivate eligible user accounts.

**Security policy:** Administrators cannot change user roles or block other administrator accounts.

### 6. AI Health Assistant
- Interactive AI-powered healthcare chat interface.
- Initial symptom guidance and health-related information.
- Medical department recommendations.
- Conversation history for authenticated users.
- Guest access where supported.
- Medical safety disclaimers.

AI-generated information is for preliminary guidance only and does not replace professional medical diagnosis or treatment.

### 7. Payment & Invoice
- Appointment payment workflow.
- SSLCommerz payment integration.
- Payment verification through the backend.
- Payment status tracking.
- Downloadable PDF payment invoices after successful payment verification.

### 8. UI & User Experience
- Tailwind CSS and shadcn/ui.
- Framer Motion / Motion animations.
- Lucide React icons.
- Responsive layouts.
- Light and dark themes.
- Toast notifications using Sonner.
- Consistent typography, spacing, and visual hierarchy.

## 🛠️ Technology Stack

| Category | Technology |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| UI Components | shadcn/ui |
| Animations | Motion |
| Icons | Lucide React |
| Authentication | Better Auth |
| API Communication | Fetch API |
| Notifications | Sonner |
| Theme Management | next-themes |
| Backend | Express.js REST API |
| Database | MongoDB Atlas |
| AI Integration | Groq |
| Payment Gateway | SSLCommerz |
| Deployment | Vercel |

## 📁 Project Structure

The frontend follows a feature-oriented architecture without a `src/` directory.

```text
caresync-client/
├── app/
│   ├── about/
│   ├── account-blocked/
│   ├── assistant/
│   ├── dashboard/
│   │   ├── admin/
│   │   ├── operator/
│   │   └── patient/
│   ├── departments/
│   ├── doctors/
│   ├── contact/
│   ├── login/
│   └── register/
│
├── components/
│   ├── assistant/
│   ├── doctors/
│   ├── layout/
│   └── ui/
│
├── features/
│   └── dashboards/
│       ├── components/
│       ├── context/
│       └── patient/
│
├── hooks/
├── config/
├── lib/
├── types/
├── public/
├── package.json
└── README.md
```

## ⚙️ Installation & Local Setup

### Prerequisites

Make sure you have installed:

- Node.js (LTS recommended).
- npm.
- Git.
- MongoDB Atlas account.
- CareSync backend running locally or deployed.

### 1. Clone the Repository

```bash
git clone https://github.com/sazidbinmostafa/CareSync.git
```

```bash
cd caresync-client
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
# Backend API
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1

# Better Auth
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000

# MongoDB
MONGODB_URI=your_mongodb_connection_string
DATABASE_NAME=CareSync

# Google OAuth (if enabled)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

Use the exact environment variable names expected by your Better Auth configuration. Never commit `.env.local` or expose credentials publicly.

### 4. Start the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### 5. Production Build

```bash
npm run build
```

Start the production server:

```bash
npm start
```

## 🔐 Test Credentials

The following credentials are provided for assignment evaluation.

| Role | Email | Password |
|---|---|---|
| Admin | admin@caresync.com | Admin@1234 |
| Doctor / Operator | [Add test operator email] | [Add test operator password] |
| Patient | [Add test patient email] | [Add test patient password] |

**Note:** These are demonstration credentials. Replace placeholders with the actual test accounts before submission. Change default passwords before using any account outside the evaluation environment.

## 🔗 Backend Integration

The client communicates with the CareSync Express REST API.

Local API base URL:

```text
http://localhost:5000/api/v1
```

Production API base URL:

```text
[ADD YOUR DEPLOYED BACKEND API URL]
```

The backend handles:

- Authentication token verification.
- User authorization and account status.
- Doctor and department data.
- Appointment and slot management.
- Payment initiation and verification.
- Analytics.
- AI assistant conversations.
- PDF invoice generation.

## 🚀 Deployment

The frontend is deployed using Vercel.

### Deployment Steps

1. Push the client repository to GitHub.
2. Import the repository into Vercel.
3. Configure the production environment variables.
4. Set the correct backend API URL.
5. Deploy the application.
6. Verify authentication, protected routes, API communication, and page refresh behavior.

**Production Website:** https://care-sync-bd.vercel.app/

## 🔒 Security Considerations

- Environment variables are used for sensitive configuration.
- Better Auth manages authentication.
- Backend authorization remains the source of truth for protected operations.
- Private dashboard routes require authentication.
- Blocked accounts are denied access to protected backend resources.
- Payment verification is performed on the server.
- AI responses include appropriate medical safety disclaimers.

## 🎯 Assignment Information

- **Assignment ID:** Assignment-10_CAT_0001
- **Project Name:** CareSync
- **Project Type:** Full-Stack Healthcare & Telehealth Platform
- **Frontend:** Next.js + TypeScript
- **Backend:** Express.js + TypeScript
- **Database:** MongoDB Atlas

## 👨‍💻 Developer

**CareSync — Making Specialist Healthcare More Accessible.**

