import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, date, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const carTypes = pgTable("car_types", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
});

export const oilTypes = pgTable("oil_types", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
});

export const reminderRules = pgTable("reminder_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  carTypeId: varchar("car_type_id").notNull(),
  oilTypeId: varchar("oil_type_id").notNull(),
  monthsInterval: integer("months_interval").notNull(),
  kmInterval: integer("km_interval").notNull(),
});

export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  plateNumber: text("plate_number").notNull(),
  carTypeId: varchar("car_type_id").notNull(),
  oilTypeId: varchar("oil_type_id").notNull(),
  currentMileage: integer("current_mileage").notNull(),
  serviceDate: text("service_date").notNull(),
  nextReminderDate: text("next_reminder_date").notNull(),
  nextReminderMileage: integer("next_reminder_mileage"),
  reminded: boolean("reminded").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messageTemplates = pgTable("message_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  template: text("template").notNull(),
  isDefault: boolean("is_default").default(false),
});

export const insertCarTypeSchema = createInsertSchema(carTypes).omit({ id: true });
export const insertOilTypeSchema = createInsertSchema(oilTypes).omit({ id: true });
export const insertReminderRuleSchema = createInsertSchema(reminderRules).omit({ id: true });
export const insertCustomerSchema = createInsertSchema(customers).omit({ id: true, reminded: true, createdAt: true });
export const insertMessageTemplateSchema = createInsertSchema(messageTemplates).omit({ id: true });

export type CarType = typeof carTypes.$inferSelect;
export type InsertCarType = z.infer<typeof insertCarTypeSchema>;
export type OilType = typeof oilTypes.$inferSelect;
export type InsertOilType = z.infer<typeof insertOilTypeSchema>;
export type ReminderRule = typeof reminderRules.$inferSelect;
export type InsertReminderRule = z.infer<typeof insertReminderRuleSchema>;
export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type MessageTemplate = typeof messageTemplates.$inferSelect;
export type InsertMessageTemplate = z.infer<typeof insertMessageTemplateSchema>;
