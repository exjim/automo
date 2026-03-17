# AUTOMO Product Development Platform

## Overview
A web application for AUTOMO, a product development platform specializing in home appliances, electronics, and general consumer products. AUTOMO provides end-to-end services: industrial design, mechanical engineering (기구설계), mold manufacturing (금형), and mass production (양산). External companies register and submit product development inquiries, while AUTOMO staff manage them through an admin-protected dashboard.

## Architecture
- **Frontend**: React + TypeScript + Tailwind CSS + Shadcn UI
- **Backend**: Express.js API with session-based auth (admin + company)
- **Database**: PostgreSQL with Drizzle ORM
- **Routing**: wouter
- **i18n**: Custom bilingual system (Korean default / English)

## Key Features
1. **Landing Page** - Single scrollable page with 6 sections: (1) Company intro (tagline, company info, 4 keywords, global org), (2) History timeline 2014-2024, (3) Products & performance stats + clients, (4) "Idea to Product" platform hero + OMD services, (5) Collaboration platform, (6) Service guide cards. Auth-aware navigation
2. **Company Registration** - Company info form with password for login
3. **Unified Login** - Email or admin ID + password (redirects to appropriate dashboard)
4. **Company Dashboard** - Shows company info, inquiry status KPIs, own inquiry list (clickable), and new request button
5. **Inquiry Detail** - Full inquiry details + messaging/chat with admin
6. **Simplified Inquiry Form** - 3-step wizard (Product Type → Details → Review); product types: new/sourcing/development; businessModel defaults to "direct"; fields: productName, keyFeatures, estimatedQuantity, targetPrice, launchSchedule, additionalNotes
7. **Service Detail Pages** - Auth-aware; CTA sends logged-in users to inquiry form with `?service=<id>` query param
8. **Service-Specific Inquiry** - When coming from a service page, shows service badge; non-logged-in users get registration step first (4 steps total)
9. **About Page** - Company intro, new product dev / product sourcing sections, main items (소형가전/생활용품/Outdoor), OMD stage-by-stage service cards, full OMD/OEM process and sourcing process sections, CTA
10. **Collaboration Platform Page** - Partner types (유통업체/브랜딩업체/자금투자업체), how-it-works steps, synergy examples, CTA
11. **Admin Dashboard** - 5 stat filter cards (companies, pending, reviewing, approved, rejected); expandable company rows; inline approve/review/reject action buttons; editable landing page stats
12. **Admin Inquiry Detail** - Full inquiry details (including service type and service requirements) + messaging/chat + status management
13. **Admin Auth** - Session-based login (username: admin, password: automo2024!)
14. **Language Toggle** - Korean (default) / English, stored in localStorage

## Auth System
- **Admin**: ID `admin`, password `automo2024!` → session stores `isAdmin` flag → `/dashboard`
- **Company**: email + password login → session stores `companyId` → `/my-dashboard`
- Both can log in from unified `/login` page
- Registration auto-logs in the company (sets companyId in session)
- Both use same express-session store; `isAdmin` flag for admin, `companyId` for company users

## Inquiry Form Product Types
- 신규제품 (new) - New product concept and development
- 소싱 (sourcing) - Find and source existing products from manufacturers
- 개발/외주 (development) - Outsourced development for specific technical areas

## Data Model
- `companies` - Company registration data (with `password` field for login)
- `inquiries` - Inquiry submissions linked to companies (includes `serviceType` and `serviceRequirements` fields; `businessModel` defaults to "direct")
- `messages` - Chat messages between company and admin, linked to inquiries
- `site_settings` - Key-value store for editable site settings (landing page stats etc.)

## Shared Hooks
- `useAuth` (`client/src/hooks/use-auth.ts`) - Checks both company and admin login state via react-query; returns `{ isLoggedIn, isAdmin, companyId, isLoading }`

## Pages
- `/` - Landing page (service cards link to detail pages; About/Collaboration nav buttons)
- `/about` - About page (company intro, services, OMD stages, processes, CTA)
- `/collaboration` - Collaboration platform page (partner types, how it works, synergies, CTA)
- `/services/:serviceId` - Service detail page (design, engineering, mold, production, collaboration, distribution, investment)
- `/service-inquiry/:serviceId` - Service-specific inquiry form (non-logged-in: includes company registration step; logged-in: skips to product type)
- `/register` - Company registration (with password)
- `/login` - Unified login (email or admin ID)
- `/my-dashboard` - Company dashboard (requires company login)
- `/my-dashboard/inquiry/:id` - Inquiry detail + chat (company view)
- `/inquiry/:companyId` - Multi-step inquiry form (3 steps)
- `/inquiry/success` - Inquiry submission confirmation
- `/admin/login` - Admin login page (alternative)
- `/admin/inquiry/:id` - Inquiry detail + chat (admin view)
- `/dashboard` - Admin dashboard (requires admin login)

## API Routes
- `POST /api/companies` - Register company (auto-login on success)
- `GET /api/companies` - List companies (admin only)
- `GET /api/companies/:id` - Get company (excludes password)
- `POST /api/inquiries` - Submit inquiry
- `GET /api/inquiries` - List inquiries (admin only)
- `GET /api/inquiries/:id` - Get inquiry (owner or admin)
- `GET /api/inquiries/:id/messages` - Get messages for inquiry (owner or admin)
- `POST /api/inquiries/:id/messages` - Send message on inquiry (owner or admin)
- `GET /api/companies/:companyId/inquiries` - Get inquiries by company (admin only)
- `PATCH /api/inquiries/:id/status` - Update inquiry status (admin only)
- `GET /api/settings` - Get site settings (public)
- `PUT /api/settings` - Update site settings (admin only)
- `POST /api/admin/login` - Admin login
- `GET /api/admin/check` - Check admin session
- `POST /api/admin/logout` - Admin logout
- `POST /api/auth/login` - Unified login (identifier + password)
- `GET /api/auth/check` - Check company session
- `POST /api/auth/logout` - Company logout
- `GET /api/my/company` - Get logged-in company info (company auth)
- `GET /api/my/inquiries` - Get logged-in company's inquiries (company auth)

## Environment
- `SESSION_SECRET` - Required for express-session
- `DATABASE_URL` - PostgreSQL connection
