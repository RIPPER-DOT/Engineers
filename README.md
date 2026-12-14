# ENGE-NEARS Website & Recruitment Portal (v2.0)

Reconstructed according to **SRS-ENGENEARS-2026-V2** using React 18+ (Vite), Tailwind CSS, Supabase (PostgreSQL + RLS + 1 MB PDF Storage), Brevo Free SMTP OTP dispatch, and Express API backend.

## Architecture & Directory Layout

```text
project-root/
|-- public/
|-- src/
|   |-- components/
|   |   |-- Navbar.jsx
|   |   |-- Footer.jsx
|   |   |-- ServiceRequestForm.jsx
|   |   |-- StaffAuthGate.jsx
|   |   `-- OperationsPanels.jsx
|   |-- dashboards/
|   |   |-- AdminDashboard.jsx
|   |   |-- CoAdminDashboard.jsx
|   |   `-- HRDashboard.jsx
|   |-- lib/
|   |   `-- supabaseClient.js
|   `-- pages/
|       |-- Home.jsx
|       |-- TechServices.jsx
|       |-- EduServices.jsx
|       |-- ContactUs.jsx
|       `-- vacancies/
|           |-- VacancyList.jsx
|           |-- OTRRegister.jsx
|           `-- CandidateDash.jsx
|-- supabase/
|   `-- schema.sql
|-- server.js
`-- README.md
```

## Key Features Implemented

1. **Zero-Phone Global Privacy Policy**: All mobile/telephone numbers and `tel:` links are eliminated; every inquiry routes to `/contact` or `ServiceRequestForm.jsx`.
2. **Two Public Divisions**:
   - `/tech-services`: Gym Management Web & App, Multi-Vendor CBT Exam Engines (TCS, Eduquity, EdCIL, IBPS patterns), E-Commerce Web & Mobile Apps, and Custom Client Solutions (100% IP transfer).
   - `/edu-services`: 4 interactive tabs—White-Label Test Platform, Board Paper Sets & Expected Papers, Coaching EdTech Suite, and the dedicated **AYU-SETU Portal** showcase tab.
3. **Vacancy & OTR System**:
   - `/vacancies`: Public job board with skills, experience, and eligibility criteria.
   - `/vacancies/register`: 6-digit SHA-256 OTP email verification (10-min expiry), permanent `ENG-CAND-2026-XXXXX` ID generation, and OTR core field locking.
   - `/vacancies/dashboard`: Read-only locked core OTR identity fields, editable supplementary profile, strict **1.00 MB (`1,048,576` bytes) PDF** resume upload validation, automated eligibility gatekeeper, educational qualification form, and live interview schedule card (hiding private `hr_comments`).
4. **Synchronized Role-Based Dashboards**:
   - `/hr/dashboard`: Candidate grouping/filtering, 1 MB PDF download, live status sync, video interview scheduler, and private HR evaluation comments.
   - `/coadmin/dashboard`: Vacancy CRUD & skill-rule configuration, OTR monitoring, HR audit, and Service Inquiry desk.
   - `/admin/dashboard`: Multi-Admin, Co-Admin & HR provisioning, suspension/role updates, full control, and audit logs.

## Running Locally

1. Copy `.env.example` to `.env` and fill in your Supabase / Brevo credentials (optional for local mode—`server.js` runs with local persistent JSON storage and dev OTP preview if unset).
2. Install dependencies and start both frontend + backend:
   ```bash
   npm install
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`
3. Apply `supabase/schema.sql` in your Supabase SQL Editor when connecting a live free-tier PostgreSQL project.

## Seeded QA Staff Accounts (Local Mode)

- **Admin**: `admin@engenears.in` / `Admin@2026`
- **Co-Admin**: `coadmin@engenears.in` / `CoAdmin@2026`
- **HR**: `hr@engenears.in` / `Hr@2026`
