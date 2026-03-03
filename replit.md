# نظام إدارة البنشر - Automotive Service Management System

## Overview
A SaaS web application for tire/oil change shops (بنشر) with a **Dynamic Service Builder** system, **Multi-Car Support**, **Auth System** (admin/worker roles), **Soft Delete/Trash**, **Billing/Trial**, **Worker Gamification**, **WhatsApp Auto-Reminders**, **Admin Signup & Onboarding**, and **Smart Customer Profiles with AI Insights**. Shop owners can create custom services with configurable fields, price modes, and number validation. Workers register visits using dynamically-generated forms. Automatic WhatsApp reminders use a **Predictive Mileage Algorithm** to set smarter reminder dates.

## Architecture
- **Frontend**: React + TypeScript + Vite, RTL Arabic UI, Tailwind CSS, react-icons (FontAwesome)
- **Backend**: Express.js (Node.js), Passport.js local auth, bcrypt, express-session (connect-pg-simple)
- **Database**: PostgreSQL with Drizzle ORM, JSONB for dynamic visit data
- **WhatsApp**: whatsapp-web.js for automated messaging via QR code scan
- **Scheduling**: node-cron for daily reminder checks with 3-8 min anti-ban delays

## Auth System
- **Login**: Passport.js local strategy at POST /api/auth/login
- **Register**: POST /api/auth/register (creates admin user, auto-login)
- **Onboarding**: PATCH /api/auth/onboarding (saves shop name/address, sets onboardingComplete=true)
- **Session**: express-session with connect-pg-simple PostgreSQL store
- **Roles**: "admin" (full access) and "worker" (add-visit + support only)
- **Default users**: admin/admin123 (المدير), worker/worker123 (العامل)
- **Middleware**: requireAuth (all routes), requireAdmin (admin-only routes)
- **Frontend**: AuthProvider context with login/register/completeOnboarding/logout functions

## Key Features
1. **Dashboard**: Interactive stat cards (clickable with navigation), ROI card, lost customers card, trial banner, due reminders, recent visits with visit detail modal (Dialog with customer info + 4 action buttons)
2. **Add Visit (زيارة جديدة)**: Two-step form with customer search/create, multi-car selection, NumpadInput with Arabic number support, dynamic service form, manual reminder override with shortcuts, worker points display
3. **Customers (العملاء)**: Customer list with multi-car display, quick-action buttons, URL filter support (?filter=today|due|returned|lost), profile link per customer
4. **Customer Profile (/customers/:id)**: Smart profile with cars, visit history, AI insights (avg days between visits), maintenance suggestions (predicted mileage), 4 action buttons
5. **Settings Hub**: Hub page with large clickable cards → sub-pages for services, whatsapp, messages, trash, billing; user management inline
6. **Service Builder (/settings/services)**: Owner creates services with custom fields (text/number/dropdown), number validation (min/max), price mode (hidden/text/options), toggle active/inactive, set reminder intervals
7. **WhatsApp Integration (/settings/whatsapp)**: QR code scanning, anti-ban delays (3-8 min random), opt-out support ("قف" keyword)
8. **Message Templates (/settings/messages)**: Customizable templates with variable substitution, opt-out footer
9. **Auto Reminder Engine**: Predictive mileage algorithm calculates daily km rate from car visit history
10. **Trash/Soft Delete (/settings/trash)**: Admin can soft-delete customers/visits, restore from trash page
11. **Billing/Trial (/settings/billing)**: 60-day free trial with progress bar, subscription plans display
12. **Worker Gamification**: Points system - workers earn points per visit
13. **Support Page**: Developer info, WhatsApp support link, quick message form
14. **Admin Signup**: Login page has signup tab for new admin accounts
15. **Onboarding Carousel**: 4-slide intro carousel for new admins, followed by shop setup form

## Color Scheme (strict)
- Primary (40%): #004A99 (Royal Dark Blue) - Headers, main buttons
- Secondary (30%): #2E86C1 (Light Blue Gradient) - Side backgrounds, service cards
- Alert (20%): #D35400 (Dark Reddish Orange) - CTA buttons, warnings
- Interactive (10%): #E67E22 (Light Orange) - Hover effects, interactive touches

## Data Model
- `users`: Auth users (id, username, passwordHash, name, role, isActive, points, email, phone, onboardingComplete, shopName, shopAddress)
- `activityLog`: Audit log (userId, action, entityType, entityId, details)
- `car_types`: Vehicle type entries (id, name)
- `services`: Dynamic service definitions (name, icon, reminderMonths, reminderKm, isActive, sortOrder, priceMode, priceOptions)
- `service_fields`: Fields per service (label, fieldType, options, required, sortOrder, validation)
- `customers`: Customer records (id, name, phone, optOutReminders, deletedAt, deletedBy)
- `customer_cars`: Cars per customer (id, customerId, carTypeId, plateNumber, currentMileage, deletedAt, deletedBy)
- `visits`: Visit records with JSONB visitData, linked to customer+car+service, mileageAtVisit, price, reminder tracking, deletedAt, deletedBy
- `app_settings`: Key-value config store (country_code, trial_start_date, trial_days, support_phone)
- `message_templates`: WhatsApp message templates with variable support

## Navigation Structure
- **Sidebar (admin)**: 5 items only - لوحة التحكم (/), زيارة جديدة (/add-visit), العملاء (/customers), الإعدادات (/settings), الدعم الفني (/support)
- **Sidebar (worker)**: 2 items - زيارة جديدة (/add-visit), الدعم الفني (/support)
- **Settings sub-routes**: /settings/services, /settings/whatsapp, /settings/messages, /settings/trash, /settings/billing
- **Customer profile**: /customers/:id

## File Structure
- `shared/schema.ts` - Database schema & types (Drizzle + Zod)
- `server/auth.ts` - Passport.js setup, register, onboarding, requireAuth/requireAdmin middleware
- `server/db.ts` - Database connection
- `server/storage.ts` - Data access layer (IStorage interface + DatabaseStorage)
- `server/routes.ts` - API endpoints for all CRUD + WhatsApp + reminders + auth + trash + support
- `server/whatsapp.ts` - WhatsApp manager (connect, send, QR)
- `server/cron.ts` - Daily reminder cron job with anti-ban delays, template variable substitution
- `server/seed.ts` - Database seed data (users, services, car types, customers, cars, visits, settings)
- `client/src/lib/auth.tsx` - AuthProvider with login/register/completeOnboarding/logout
- `client/src/lib/numpad-utils.ts` - Arabic number normalization utility
- `client/src/components/numpad-input.tsx` - NumpadInput component with quick-add buttons
- `client/src/components/app-sidebar.tsx` - Simplified role-based navigation sidebar (5 items admin, 2 items worker)
- `client/src/components/creatable-combobox.tsx` - Reusable combobox with inline create
- `client/src/pages/login.tsx` - Login + signup tabs
- `client/src/pages/onboarding.tsx` - 4-slide carousel + shop setup form
- `client/src/pages/dashboard.tsx` - Interactive dashboard with clickable cards + visit detail modal
- `client/src/pages/add-visit.tsx` - Two-step visit registration with numpad, manual reminder override
- `client/src/pages/customers.tsx` - Customer list with filters, profile links
- `client/src/pages/customer-profile.tsx` - Smart customer profile with AI insights & maintenance suggestions
- `client/src/pages/settings.tsx` - Re-exports settings-hub (hub page)
- `client/src/pages/settings-hub.tsx` - Settings hub with card grid + user management
- `client/src/pages/settings-services.tsx` - Service Builder with price mode & number validation
- `client/src/pages/whatsapp.tsx` - WhatsApp connection + manual reminder trigger
- `client/src/pages/messages.tsx` - Message template management
- `client/src/pages/trash.tsx` - Soft-deleted items recovery (admin only)
- `client/src/pages/billing.tsx` - Trial status, subscription plans
- `client/src/pages/support.tsx` - Developer info, quick support message

## Template Variables
- `[اسم_العميل]` - Customer name
- `[نوع_السيارة]` - Car type
- `[رقم_اللوحة]` - Plate number
- `[الممشى]` - Current mileage
- `[اسم_الخدمة]` - Service name

## CSS Animations
- `animate-fadeIn` - Fade in effect
- `animate-slideUp` - Slide up with fade
- `animate-oil-drop` - Oil drop bouncing (dashboard icons)
- `animate-flicker` - Flickering effect (alert icons)
- `animate-pulse-glow` - Pulsing glow shadow (CTA buttons)

## UI/UX
- Automotive-themed with FontAwesome icons (react-icons/fa)
- CSS transitions and animations for smooth interactions
- Touch-friendly large buttons for mobile workers
- Cards with rounded corners and shadows
- Cairo + Tajawal Arabic fonts, full RTL support
- NumpadInput component with quick-add buttons and Arabic number normalization
- Role-based navigation: admin sees all pages, worker sees only add-visit + support
- No emoji in UI text - use icon components instead
- Onboarding flow: new admins see carousel → shop setup → dashboard
- Settings hub pattern: hub page with clickable cards → sub-pages with back buttons
