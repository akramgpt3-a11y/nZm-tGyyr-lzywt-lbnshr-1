# نظام إدارة البنشر - Automotive Service Management System

## Overview
A SaaS web application for tire/oil change shops (بنشر) with a **Dynamic Service Builder** system, **Multi-Car Support**, **Auth System** (admin/worker roles), **Soft Delete/Trash**, **Billing/Trial**, **Worker Gamification**, and **WhatsApp Auto-Reminders**. Shop owners can create custom services with configurable fields, price modes, and number validation. Workers register visits using dynamically-generated forms. Automatic WhatsApp reminders use a **Predictive Mileage Algorithm** to set smarter reminder dates.

## Architecture
- **Frontend**: React + TypeScript + Vite, RTL Arabic UI, Tailwind CSS, react-icons (FontAwesome)
- **Backend**: Express.js (Node.js), Passport.js local auth, bcrypt, express-session (connect-pg-simple)
- **Database**: PostgreSQL with Drizzle ORM, JSONB for dynamic visit data
- **WhatsApp**: whatsapp-web.js for automated messaging via QR code scan
- **Scheduling**: node-cron for daily reminder checks with 3-8 min anti-ban delays

## Auth System
- **Login**: Passport.js local strategy at POST /api/auth/login
- **Session**: express-session with connect-pg-simple PostgreSQL store
- **Roles**: "admin" (full access) and "worker" (add-visit + support only)
- **Default users**: admin/admin123 (المدير), worker/worker123 (العامل)
- **Middleware**: requireAuth (all routes), requireAdmin (admin-only routes)
- **Frontend**: AuthProvider context, useAuth hook, LoginPage component

## Key Features
1. **Dashboard**: Overview stats, ROI card (returning customers %), lost customers card (>30 days), trial banner, due reminders, recent visits
2. **Add Visit (زيارة جديدة)**: Two-step form with customer search/create, multi-car selection, NumpadInput with Arabic number support, dynamic service form, manual reminder override with shortcuts, worker points display
3. **Customers (العملاء)**: Customer list with multi-car display, quick-action buttons (Call/WhatsApp/SMS/Copy)
4. **Service Builder (صانع الخدمات)**: Owner creates services with custom fields (text/number/dropdown), number validation (min/max), price mode (hidden/text/options), toggle active/inactive, set reminder intervals
5. **WhatsApp Integration**: QR code scanning, anti-ban delays (3-8 min random), opt-out support ("قف" keyword)
6. **Message Templates**: Customizable templates with variable substitution, opt-out footer
7. **Auto Reminder Engine**: Predictive mileage algorithm calculates daily km rate from car visit history
8. **Trash/Soft Delete**: Admin can soft-delete customers/visits, restore from trash page
9. **Billing/Trial**: 60-day free trial with progress bar, subscription plans display
10. **Worker Gamification**: Points system - workers earn points per visit
11. **Support Page**: Developer info, WhatsApp support link, quick message form

## Color Scheme (strict)
- Primary (40%): #004A99 (Royal Dark Blue) - Headers, main buttons
- Secondary (30%): #2E86C1 (Light Blue Gradient) - Side backgrounds, service cards
- Alert (20%): #D35400 (Dark Reddish Orange) - CTA buttons, warnings
- Interactive (10%): #E67E22 (Light Orange) - Hover effects, interactive touches

## Data Model
- `users`: Auth users (id, username, passwordHash, name, role, isActive, points)
- `activityLog`: Audit log (userId, action, entityType, entityId, details)
- `car_types`: Vehicle type entries (id, name)
- `services`: Dynamic service definitions (name, icon, reminderMonths, reminderKm, isActive, sortOrder, priceMode, priceOptions)
- `service_fields`: Fields per service (label, fieldType, options, required, sortOrder, validation)
- `customers`: Customer records (id, name, phone, optOutReminders, deletedAt, deletedBy)
- `customer_cars`: Cars per customer (id, customerId, carTypeId, plateNumber, currentMileage, deletedAt, deletedBy)
- `visits`: Visit records with JSONB visitData, linked to customer+car+service, mileageAtVisit, price, reminder tracking, deletedAt, deletedBy
- `app_settings`: Key-value config store (country_code, trial_start_date, trial_days, support_phone)
- `message_templates`: WhatsApp message templates with variable support

## File Structure
- `shared/schema.ts` - Database schema & types (Drizzle + Zod)
- `server/auth.ts` - Passport.js setup, requireAuth/requireAdmin middleware
- `server/db.ts` - Database connection
- `server/storage.ts` - Data access layer (IStorage interface + DatabaseStorage)
- `server/routes.ts` - API endpoints for all CRUD + WhatsApp + reminders + auth + trash + support
- `server/whatsapp.ts` - WhatsApp manager (connect, send, QR)
- `server/cron.ts` - Daily reminder cron job with anti-ban delays, template variable substitution
- `server/seed.ts` - Database seed data (users, services, car types, customers, cars, visits, settings)
- `client/src/lib/auth.tsx` - AuthProvider, useAuth hook
- `client/src/lib/numpad-utils.ts` - Arabic number normalization utility
- `client/src/components/numpad-input.tsx` - NumpadInput component with quick-add buttons
- `client/src/components/app-sidebar.tsx` - Role-based navigation sidebar
- `client/src/components/creatable-combobox.tsx` - Reusable combobox with inline create
- `client/src/pages/login.tsx` - Login page
- `client/src/pages/dashboard.tsx` - Dashboard with stats, ROI, lost customers, trial banner
- `client/src/pages/add-visit.tsx` - Two-step visit registration with numpad, manual reminder override
- `client/src/pages/customers.tsx` - Customer list with multi-car, quick actions
- `client/src/pages/settings.tsx` - Service Builder with price mode & number validation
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
