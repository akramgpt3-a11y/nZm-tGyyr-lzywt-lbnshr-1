# نظام إدارة البنشر - Oil Change Reminder System

## Overview
A SaaS web application for tire/oil change shops (بنشر) to register customer data and automatically remind them about oil change appointments via WhatsApp.

## Architecture
- **Frontend**: React + TypeScript + Vite, RTL Arabic UI, Tailwind CSS
- **Backend**: Express.js (Node.js)
- **Database**: PostgreSQL with Drizzle ORM
- **WhatsApp**: whatsapp-web.js for automated messaging via QR code scan
- **Scheduling**: node-cron for daily reminder checks

## Key Features
1. **Dashboard**: Overview of customers, stats, due reminders, and upcoming reminders
2. **Add Customer**: Quick form for registering customers with car/oil type and mileage
3. **Settings**: Dynamic management of car types, oil types, and reminder rules
4. **WhatsApp Integration**: QR code scanning to connect shop's WhatsApp number
5. **Message Templates**: Customizable message templates with variable substitution
6. **Auto Reminder Engine**: Calculates next reminder date based on rules, sends WhatsApp daily

## Color Scheme
- Primary (40%): #004A99 (Royal Dark Blue) - Headers, main buttons
- Secondary (30%): #2E86C1 (Light Blue Gradient) - Side backgrounds, icons
- Alert (20%): #D35400 (Dark Reddish Orange) - Important buttons, near-due dates
- Extra (10%): #E67E22 (Light Orange) - Interactive touches

## Data Model
- `car_types`: Vehicle type entries
- `oil_types`: Oil type entries
- `reminder_rules`: Rules linking car+oil type to reminder interval (months/km)
- `customers`: Customer records with service date and next reminder date
- `message_templates`: WhatsApp message templates with variable support

## File Structure
- `shared/schema.ts` - Database schema & types
- `server/db.ts` - Database connection
- `server/storage.ts` - Data access layer (IStorage interface)
- `server/routes.ts` - API endpoints
- `server/whatsapp.ts` - WhatsApp manager (connect, send, QR)
- `server/cron.ts` - Daily reminder cron job
- `server/seed.ts` - Database seed data
- `client/src/pages/` - Dashboard, AddCustomer, Settings, WhatsApp, Messages
- `client/src/components/app-sidebar.tsx` - Navigation sidebar

## Template Variables
- `[اسم_العميل]` - Customer name
- `[نوع_السيارة]` - Car type
- `[نوع_الزيت]` - Oil type
- `[رقم_اللوحة]` - Plate number
- `[الممشى]` - Current mileage
