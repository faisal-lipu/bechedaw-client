# Bechedaw.com — Community Buy & Sell Marketplace (Frontend)

**Bechedaw.com** is a full-stack, role-based community marketplace for buying and selling verified pre-owned goods in Bangladesh. It replaces chaotic social media groups with verified sellers, moderated listings, backend-driven search, Stripe & SSLCommerz secure payments, verified buyer reviews, MongoDB aggregation analytics, and an AI shopping assistant (**Bechedaw Assistant**).

- **Live Site URL:** https://bechedaw-client.vercel.app
- **Live API URL:** https://bechedaw-server-eight.vercel.app
- **Backend Repository:** https://github.com/faisal-lipu/bechedaw-server

---

## Key Features

- **Role-Based Access Control (Admin, Seller, User/Buyer):** Separate protected dashboards (`/dashboard/user`, `/dashboard/seller`, `/dashboard/admin`), with pending seller approval gating.
- **BetterAuth + JWT Security:** Persistent sessions across reloads with automatic JWT Bearer token attachment for Express API calls.
- **Advanced Search, Filter, Sort & Pagination:** MongoDB-backed keyword search, category, price range, condition, location, sorting (`newest`, `price_asc`, `price_desc`, `popular`), and multi-page pagination.
- **Stripe & SSLCommerz Payment Workflow:** Server-enforced database pricing, Stripe Checkout / SSLCommerz session initialization, server-side verification, order lifecycle (`pending` -> `confirmed` -> `shipped` -> `delivered`), and downloadable **PDF Receipts**.
- **Bechedaw Assistant (Gemini AI):** Conversational shopping guide grounded on live, safe marketplace listings.
- **Analytics & Optional Distinction Features:** Interactive Recharts dashboards, wishlist with price-drop notifications, seller featured listing promotion, and downloadable PDF payment receipts.

---

## Test Credentials (All Three Roles)

| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@bechedaw.com` | `Admin123` | Full platform moderation & analytics |
| **Seller (Approved)** | `seller@bechedaw.com` | `Seller123` | Active seller inventory & sales |
| **Seller (Pending)** | `pending.seller@bechedaw.com` | `Seller123` | Pending approval status gate |
| **User (Buyer)** | `buyer@bechedaw.com` | `Buyer123` | Browse, buy, wishlist, & review |

---

## NPM Packages Used

- `next` (`16.x`), `react` (`19.x`), `react-dom`, `typescript`
- `better-auth` (React client & `jwtClient` plugin)
- `tailwindcss` (`v4`), `@base-ui/react`, `class-variance-authority`, `clsx`, `tailwind-merge`
- `framer-motion`, `lucide-react`, `sonner`
- `recharts` (Dashboard analytics charts)
- `jspdf` (Downloadable PDF payment receipts)

---

## Local Setup

1. Copy `.env.example` to `.env.local` and configure:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   NEXT_PUBLIC_AUTH_URL=http://localhost:5000
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```
2. Install dependencies & run:
   ```bash
   npm install
   npm run dev
   ```
