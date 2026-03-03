# نظام إدارة البنشر - Automotive Service Management System

## Overview
A SaaS web application for tire/oil change shops (بنشر) with a **Dynamic Service Builder** system and **Multi-Car Support**. Shop owners can create custom services with configurable fields, price modes, and number validation. Workers register visits using dynamically-generated forms. Automatic WhatsApp reminders use a **Predictive Mileage Algorithm** to set smarter reminder dates.

## Architecture
- **Frontend**: React + TypeScript + Vite, RTL Arabic UI, Tailwind CSS, react-icons (FontAwesome)
- **Backend**: Express.js (Node.js)
- **Database**: PostgreSQL with Drizzle ORM, JSONB for dynamic visit data
- **WhatsApp**: whatsapp-web.js for automated messaging via QR code scan
- **Scheduling**: node-cron for daily reminder checks

## Key Features
1. **Dashboard**: Overview stats (customers, visits, today's visits, due reminders), recent visits list, due reminder alerts
2. **Add Visit (زيارة جديدة)**: Two-step form - customer selection (search/new) → car selection (multi-car) → dynamic service form with price fields
3. **Customers (العملاء)**: Customer list with multi-car display, quick-action buttons (Call/WhatsApp/SMS/Copy)
4. **Service Builder (صانع الخدمات)**: Owner creates services with custom fields (text/number/dropdown), number validation (min/max), price mode (hidden/text/options), toggle active/inactive, set reminder intervals
5. **WhatsApp Integration**: QR code scanning to connect shop's WhatsApp number
6. **Message Templates**: Customizable templates with variable substitution
7. **Auto Reminder Engine**: Predictive mileage algorithm calculates daily km rate from car visit history to estimate optimal reminder dates
8. **Multi-Car Support**: Each customer can have multiple cars, visits link to specific cars

## Color Scheme (strict)
- Primary (40%): #004A99 (Royal Dark Blue) - Headers, main buttons
- Secondary (30%): #2E86C1 (Light Blue Gradient) - Side backgrounds, service cards
- Alert (20%): #D35400 (Dark Reddish Orange) - CTA buttons, warnings
- Interactive (10%): #E67E22 (Light Orange) - Hover effects, interactive touches

## Data Model
- `car_types`: Vehicle type entries (id, name)
- `services`: Dynamic service definitions (name, icon, reminderMonths, reminderKm, isActive, sortOrder, priceMode, priceOptions)
- `service_fields`: Fields per service (label, fieldType: text/number/dropdown, options as JSONB, required, sortOrder, validation as JSONB {min, max})
- `customers`: Customer records (id, name, phone) - simplified, no car info
- `customer_cars`: Cars per customer (id, customerId, carTypeId, plateNumber, currentMileage)
- `visits`: Visit records with JSONB visitData, linked to customer+car+service, includes mileageAtVisit, price, reminder tracking
- `app_settings`: Key-value config store (e.g., country_code = "967")
- `message_templates`: WhatsApp message templates with variable support

## File Structure
- `shared/schema.ts` - Database schema & types (Drizzle + Zod)
- `server/db.ts` - Database connection
- `server/storage.ts` - Data access layer (IStorage interface + DatabaseStorage)
- `server/routes.ts` - API endpoints for all CRUD + WhatsApp + reminders
- `server/whatsapp.ts` - WhatsApp manager (connect, send, QR)
- `server/cron.ts` - Daily reminder cron job with template variable substitution
- `server/seed.ts` - Database seed data (4 services, 6 car types, 4 customers with 5 cars, 4 visits)
- `client/src/pages/dashboard.tsx` - Dashboard with stats and visit list
- `client/src/pages/add-visit.tsx` - Two-step visit registration with dynamic form, multi-car support
- `client/src/pages/customers.tsx` - Customer list with multi-car, quick actions (call/whatsapp/sms/copy)
- `client/src/pages/settings.tsx` - Service Builder with price mode & number validation
- `client/src/pages/whatsapp.tsx` - WhatsApp connection + manual reminder trigger
- `client/src/pages/messages.tsx` - Message template management
- `client/src/components/app-sidebar.tsx` - Navigation sidebar with FontAwesome icons
- `client/src/components/creatable-combobox.tsx` - Reusable combobox with inline create capability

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
- Customer quick-action buttons: Call, SMS, WhatsApp, Copy number
