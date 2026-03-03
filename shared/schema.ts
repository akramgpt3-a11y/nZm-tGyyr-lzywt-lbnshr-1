import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, jsonb, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  role: text("role").notNull().default("worker"),
  isActive: boolean("is_active").notNull().default(true),
  points: integer("points").notNull().default(0),
  onboardingComplete: boolean("onboarding_complete").notNull().default(false),
  shopName: text("shop_name"),
  shopAddress: text("shop_address"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const carTypes = pgTable("car_types", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
});

export const services = pgTable("services", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  icon: text("icon").notNull().default("wrench"),
  reminderMonths: integer("reminder_months").notNull().default(3),
  reminderKm: integer("reminder_km").notNull().default(5000),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  priceMode: text("price_mode").notNull().default("hidden"),
  priceOptions: jsonb("price_options").$type<string[]>().default([]),
});

export const serviceFields = pgTable("service_fields", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  serviceId: varchar("service_id").notNull(),
  label: text("label").notNull(),
  fieldType: text("field_type").notNull().default("text"),
  options: jsonb("options").$type<string[]>().default([]),
  required: boolean("required").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  validation: jsonb("validation").$type<{ min?: number; max?: number }>().default({}),
});

export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  optOutReminders: boolean("opt_out_reminders").notNull().default(false),
  deletedAt: timestamp("deleted_at"),
  deletedBy: varchar("deleted_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const customerCars = pgTable("customer_cars", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull(),
  carTypeId: varchar("car_type_id").notNull(),
  plateNumber: text("plate_number").notNull(),
  currentMileage: integer("current_mileage").notNull().default(0),
  deletedAt: timestamp("deleted_at"),
  deletedBy: varchar("deleted_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const visits = pgTable("visits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull(),
  carId: varchar("car_id").notNull(),
  serviceId: varchar("service_id").notNull(),
  visitData: jsonb("visit_data").$type<Record<string, any>>().default({}),
  price: text("price"),
  mileageAtVisit: integer("mileage_at_visit"),
  serviceDate: text("service_date").notNull(),
  nextReminderDate: text("next_reminder_date").notNull(),
  nextReminderMileage: integer("next_reminder_mileage"),
  reminded: boolean("reminded").default(false),
  createdBy: varchar("created_by"),
  deletedAt: timestamp("deleted_at"),
  deletedBy: varchar("deleted_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const activityLog = pgTable("activity_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  userName: text("user_name").notNull(),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: varchar("entity_id"),
  details: text("details"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const appSettings = pgTable("app_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
});

export const messageTemplates = pgTable("message_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  template: text("template").notNull(),
  isDefault: boolean("is_default").default(false),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, points: true }).extend({
  email: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  onboardingComplete: z.boolean().optional(),
  shopName: z.string().nullable().optional(),
  shopAddress: z.string().nullable().optional(),
});
export const insertCarTypeSchema = createInsertSchema(carTypes).omit({ id: true });
export const insertServiceSchema = createInsertSchema(services).omit({ id: true });
export const insertServiceFieldSchema = createInsertSchema(serviceFields).omit({ id: true });
export const insertCustomerSchema = createInsertSchema(customers).omit({ id: true, createdAt: true, deletedAt: true, deletedBy: true, optOutReminders: true });
export const insertCustomerCarSchema = createInsertSchema(customerCars).omit({ id: true, createdAt: true, deletedAt: true, deletedBy: true });
export const insertVisitSchema = createInsertSchema(visits).omit({ id: true, reminded: true, createdAt: true, deletedAt: true, deletedBy: true });
export const insertMessageTemplateSchema = createInsertSchema(messageTemplates).omit({ id: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type CarType = typeof carTypes.$inferSelect;
export type InsertCarType = z.infer<typeof insertCarTypeSchema>;
export type Service = typeof services.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type ServiceField = typeof serviceFields.$inferSelect;
export type InsertServiceField = z.infer<typeof insertServiceFieldSchema>;
export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type CustomerCar = typeof customerCars.$inferSelect;
export type InsertCustomerCar = z.infer<typeof insertCustomerCarSchema>;
export type Visit = typeof visits.$inferSelect;
export type InsertVisit = z.infer<typeof insertVisitSchema>;
export type AppSetting = typeof appSettings.$inferSelect;
export type MessageTemplate = typeof messageTemplates.$inferSelect;
export type InsertMessageTemplate = z.infer<typeof insertMessageTemplateSchema>;
export type ActivityLogEntry = typeof activityLog.$inferSelect;
