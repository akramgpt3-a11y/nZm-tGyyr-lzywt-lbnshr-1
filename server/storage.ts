import { eq } from "drizzle-orm";
import { db } from "./db";
import {
  carTypes, oilTypes, reminderRules, customers, messageTemplates,
  type CarType, type InsertCarType,
  type OilType, type InsertOilType,
  type ReminderRule, type InsertReminderRule,
  type Customer, type InsertCustomer,
  type MessageTemplate, type InsertMessageTemplate,
} from "@shared/schema";

export interface IStorage {
  getCarTypes(): Promise<CarType[]>;
  createCarType(data: InsertCarType): Promise<CarType>;
  deleteCarType(id: string): Promise<void>;

  getOilTypes(): Promise<OilType[]>;
  createOilType(data: InsertOilType): Promise<OilType>;
  deleteOilType(id: string): Promise<void>;

  getReminderRules(): Promise<ReminderRule[]>;
  getReminderRule(carTypeId: string, oilTypeId: string): Promise<ReminderRule | undefined>;
  createReminderRule(data: InsertReminderRule): Promise<ReminderRule>;
  updateReminderRule(id: string, data: Partial<InsertReminderRule>): Promise<ReminderRule>;
  deleteReminderRule(id: string): Promise<void>;

  getCustomers(): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(data: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, data: Partial<InsertCustomer>): Promise<Customer>;
  deleteCustomer(id: string): Promise<void>;
  getCustomersDueToday(): Promise<Customer[]>;
  markCustomerReminded(id: string): Promise<void>;

  getMessageTemplates(): Promise<MessageTemplate[]>;
  getDefaultTemplate(): Promise<MessageTemplate | undefined>;
  createMessageTemplate(data: InsertMessageTemplate): Promise<MessageTemplate>;
  updateMessageTemplate(id: string, data: Partial<InsertMessageTemplate>): Promise<MessageTemplate>;
  deleteMessageTemplate(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getCarTypes(): Promise<CarType[]> {
    return db.select().from(carTypes);
  }

  async createCarType(data: InsertCarType): Promise<CarType> {
    const [result] = await db.insert(carTypes).values(data).returning();
    return result;
  }

  async deleteCarType(id: string): Promise<void> {
    await db.delete(carTypes).where(eq(carTypes.id, id));
  }

  async getOilTypes(): Promise<OilType[]> {
    return db.select().from(oilTypes);
  }

  async createOilType(data: InsertOilType): Promise<OilType> {
    const [result] = await db.insert(oilTypes).values(data).returning();
    return result;
  }

  async deleteOilType(id: string): Promise<void> {
    await db.delete(oilTypes).where(eq(oilTypes.id, id));
  }

  async getReminderRules(): Promise<ReminderRule[]> {
    return db.select().from(reminderRules);
  }

  async getReminderRule(carTypeId: string, oilTypeId: string): Promise<ReminderRule | undefined> {
    const [result] = await db.select().from(reminderRules)
      .where(eq(reminderRules.carTypeId, carTypeId))
      .limit(1);
    if (result && result.oilTypeId === oilTypeId) return result;
    const results = await db.select().from(reminderRules)
      .where(eq(reminderRules.oilTypeId, oilTypeId));
    return results.find(r => r.carTypeId === carTypeId);
  }

  async createReminderRule(data: InsertReminderRule): Promise<ReminderRule> {
    const [result] = await db.insert(reminderRules).values(data).returning();
    return result;
  }

  async updateReminderRule(id: string, data: Partial<InsertReminderRule>): Promise<ReminderRule> {
    const [result] = await db.update(reminderRules).set(data).where(eq(reminderRules.id, id)).returning();
    return result;
  }

  async deleteReminderRule(id: string): Promise<void> {
    await db.delete(reminderRules).where(eq(reminderRules.id, id));
  }

  async getCustomers(): Promise<Customer[]> {
    return db.select().from(customers);
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    const [result] = await db.select().from(customers).where(eq(customers.id, id));
    return result;
  }

  async createCustomer(data: InsertCustomer): Promise<Customer> {
    const [result] = await db.insert(customers).values(data).returning();
    return result;
  }

  async updateCustomer(id: string, data: Partial<InsertCustomer>): Promise<Customer> {
    const [result] = await db.update(customers).set(data).where(eq(customers.id, id)).returning();
    return result;
  }

  async deleteCustomer(id: string): Promise<void> {
    await db.delete(customers).where(eq(customers.id, id));
  }

  async getCustomersDueToday(): Promise<Customer[]> {
    const today = new Date().toISOString().split("T")[0];
    const all = await db.select().from(customers);
    return all.filter(c => c.nextReminderDate <= today && !c.reminded);
  }

  async markCustomerReminded(id: string): Promise<void> {
    await db.update(customers).set({ reminded: true }).where(eq(customers.id, id));
  }

  async getMessageTemplates(): Promise<MessageTemplate[]> {
    return db.select().from(messageTemplates);
  }

  async getDefaultTemplate(): Promise<MessageTemplate | undefined> {
    const [result] = await db.select().from(messageTemplates).where(eq(messageTemplates.isDefault, true));
    return result;
  }

  async createMessageTemplate(data: InsertMessageTemplate): Promise<MessageTemplate> {
    const [result] = await db.insert(messageTemplates).values(data).returning();
    return result;
  }

  async updateMessageTemplate(id: string, data: Partial<InsertMessageTemplate>): Promise<MessageTemplate> {
    if (data.isDefault) {
      await db.update(messageTemplates).set({ isDefault: false }).where(eq(messageTemplates.isDefault, true));
    }
    const [result] = await db.update(messageTemplates).set(data).where(eq(messageTemplates.id, id)).returning();
    return result;
  }

  async deleteMessageTemplate(id: string): Promise<void> {
    await db.delete(messageTemplates).where(eq(messageTemplates.id, id));
  }
}

export const storage = new DatabaseStorage();
