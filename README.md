# AuraCare Hospital — Healing, Reimagined.

A full-stack, production-quality hospital & clinic platform serving the **United States** and **United Kingdom**, built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **GSAP (ScrollTrigger)**, **Lenis Smooth Scroll**, **Framer Motion**, **Prisma + SQLite/PostgreSQL**, **NextAuth.js**, and **Recharts**.

---

## Features

- **Design System & Navigation**:
  - Deep Teal (`#0B3C49`), Mint Aqua (`#3DDBB5`), Warm Coral (`#FF7A6B`), Soft Sand (`#F6F1EA`), Ink (`#0A1A1F`), `Fraunces` + `Plus Jakarta Sans`, grain texture overlay, glassmorphic cards, and smooth Dark Mode toggle.
  - Slim top utility bar (24/7 Emergency `911` / `999`, regional phone, email, live Open/Closed status) + single-line floating pill navbar with 5 primary items (`Departments` mega-menu, `Doctors`, `Services`, `Insurance`, `More` dropdown), Framer Motion `layoutId` active indicator, smart hide-on-scroll-down / shrink-on-scroll, and fullscreen mobile drawer.
- **US & UK Regionalization** (auto-detected from browser locale/timezone, switchable in Footer):
  - **United States**: `USD ($)`, `911` emergency, `MM/DD/YYYY`, ZIP code validation, HIPAA Notice of Privacy Practices, Joint Commission accreditation, Manhattan & Houston campuses, and 10 US insurance panels (UnitedHealthcare, Aetna, Cigna, Blue Cross Blue Shield, Humana, Kaiser-style HMO, Medicare, Medicaid, Meritain Employer, Optum Corporate).
  - **United Kingdom**: `GBP (£)`, `999` emergency, `DD/MM/YYYY`, UK postcode validation, UK GDPR Health Data Notice, CQC regulation, London & Manchester campuses, and 8 UK panels (Bupa, AXA Health, Aviva Health, Vitality Health, WPA, NHS Referral Pathway, Bupa Corporate Select, Healix Employer Trust).
- **Clinical & Insurance Workflows**:
  - **6-Step Booking (`/book`)**: Campus branch selection, live slot conflict checking, Photo ID + ZIP/Postcode validation, HIPAA/UK GDPR consent, Self-Pay vs Insurance with front/back card upload, confetti confirmation, and downloadable **PDF appointment slip**.
  - **Insurance Hub (`/insurance`)**: Regional & type filters, interactive **Coverage Checker** (Member ID + Group/Membership # + treatment co-pay estimate in regional currency), Direct Billing vs Reimbursement stepper, and downloadable **PDF Document Checklist**.
  - **Patient Portal (`/portal`)**: NextAuth login/register, cancel/reschedule appointments, download medical report & prescription PDFs, manage saved policies, submit reimbursement claims with 4-stage timeline, and pay invoices online with receipt PDFs.
  - **Admin Console (`/admin`)**: Role-protected dashboard with Recharts analytics, appointment approval, Prior Authorization / Pre-authorisation & claim review, Doctor/Department/Insurance Partner CRUD, blog publishing, and message resolution.
- **Compliance & Extras**:
  - Cookie consent banner (`Accept All`, `Reject`, `Manage`), `/privacy` legal/compliance center, AuraBot care assistant, WhatsApp link, flatlining ECG 404 page, and dynamic `sitemap.xml` / `robots.txt` + JSON-LD schema.

---

## Demo Accounts

- **Patient Portal**: `patient@auracare.health` / `Patient@123`
- **Admin Console**: `admin@auracare.health` / `Admin@123`

*(One-click quick-fill buttons are available on `/portal/login`.)*

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env`:
   ```env
   DATABASE_URL="file:./dev.db"
   NEXTAUTH_SECRET="your-32-char-random-secret"
   NEXTAUTH_URL="http://localhost:3000"
   ```

3. **Initialize & Seed Database**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Deploying to Vercel

1. Update `prisma/schema.prisma` datasource `provider` to `"postgresql"` and set `DATABASE_URL` in Vercel Environment Variables.
2. Set `NEXTAUTH_SECRET` and `NEXTAUTH_URL` (plus optional `SMTP_*` and `STRIPE_*` keys).
3. Build command: `npx prisma generate && npx prisma db push && npm run build`.
4. Seed production once via `npx tsx prisma/seed.ts`.
