# نظام إدارة البنشر - Automotive Service Management System

## Overview
A SaaS web application for tire/oil change shops (بنشر) with a **Dynamic Service Builder** system. Shop owners can create custom services with configurable fields, and workers register visits using dynamically-generated forms. Automatic WhatsApp reminders are sent when services are due.

## Architecture
- **Frontend**: React + TypeScript + Vite, RTL Arabic UI, Tailwind CSS, react-icons (FontAwesome)
- **Backend**: Express.js (Node.js)
- **Database**: PostgreSQL with Drizzle ORM, JSONB for dynamic visit data
- **WhatsApp**: whatsapp-web.js for automated messaging via QR code scan
- **Scheduling**: node-cron for daily reminder checks

## Key Features
1. **Dashboard**: Overview stats (customers, visits, today's visits, due reminders), recent visits list, due reminder alerts
2. **Add Visit (زيارة جديدة)**: Two-step form - customer info (new or existing) then dynamic service form built from service fields
3. **Customers (العملاء)**: Customer list with visit history summary
4. **Service Builder (صانع الخدمات)**: Owner creates services with custom fields (text/number/dropdown), toggle active/inactive, set reminder intervals
5. **WhatsApp Integration**: QR code scanning to connect shop's WhatsApp number
6. **Message Templates**: Customizable templates with variable substitution
7. **Auto Reminder Engine**: Calculates next reminder per-service, sends WhatsApp daily at 9 AM

## Color Scheme (strict)
- Primary (40%): #004A99 (Royal Dark Blue) - Headers, main buttons
- Secondary (30%): #2E86C1 (Light Blue Gradient) - Side backgrounds, service cards
- Alert (20%): #D35400 (Dark Reddish Orange) - CTA buttons, warnings
- Interactive (10%): #E67E22 (Light Orange) - Hover effects, interactive touches

## Data Model
- `car_types`: Vehicle type entries (id, name)
- `services`: Dynamic service definitions (name, icon, reminderMonths, reminderKm, isActive, sortOrder)
- `service_fields`: Fields per service (label, fieldType: text/number/dropdown, options as JSONB, required, sortOrder)
- `customers`: Customer records (name, phone, plateNumber, carTypeId, currentMileage)
- `visits`: Visit records with JSONB visitData, linked to customer+service, includes reminder tracking
- `message_templates`: WhatsApp message templates with variable support

## File Structure
- `shared/schema.ts` - Database schema & types (Drizzle + Zod)
- `server/db.ts` - Database connection
- `server/storage.ts` - Data access layer (IStorage interface + DatabaseStorage)
- `server/routes.ts` - API endpoints for all CRUD + WhatsApp + reminders
- `server/whatsapp.ts` - WhatsApp manager (connect, send, QR)
- `server/cron.ts` - Daily reminder cron job
- `server/seed.ts` - Database seed data (4 services, 6 car types, 4 customers, 4 visits)
- `client/src/pages/dashboard.tsx` - Dashboard with stats and visit list
- `client/src/pages/add-visit.tsx` - Two-step visit registration with dynamic form
- `client/src/pages/customers.tsx` - Customer list view
- `client/src/pages/settings.tsx` - Service Builder (create/edit services & fields, manage car types)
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

## UI/UX
- Automotive-themed with FontAwesome icons (react-icons/fa)
- CSS transitions (fadeIn, slideUp) for smooth interactions
- Touch-friendly large buttons for mobile workers
- Cards with rounded corners and shadows
- Cairo + Tajawal Arabic fonts, full RTL support
