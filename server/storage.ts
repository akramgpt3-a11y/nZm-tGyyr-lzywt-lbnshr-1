import { eq, isNull, isNotNull, and } from "drizzle-orm";
import { db } from "./db";
import {
  users, carTypes, services, serviceFields, customers, customerCars, visits,
  messageTemplates, appSettings, activityLog,
  type User, type InsertUser,
  type CarType, type InsertCarType,
  type Service, type InsertService,
  type ServiceField, type InsertServiceField,
  type Customer, type InsertCustomer,
  type CustomerCar, type InsertCustomerCar,
  type Visit, type InsertVisit,
  type AppSetting,
  type MessageTemplate, type InsertMessageTemplate,
  type ActivityLogEntry,
} from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
  createUser(data: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<User>;
  addUserPoints(id: string, points: number): Promise<void>;

  getCarTypes(): Promise<CarType[]>;
  createCarType(data: InsertCarType): Promise<CarType>;
  deleteCarType(id: string): Promise<void>;

  getServices(): Promise<Service[]>;
  getService(id: string): Promise<Service | undefined>;
  createService(data: InsertService): Promise<Service>;
  updateService(id: string, data: Partial<InsertService>): Promise<Service>;
  deleteService(id: string): Promise<void>;

  getServiceFields(serviceId: string): Promise<ServiceField[]>;
  getAllServiceFields(): Promise<ServiceField[]>;
  createServiceField(data: InsertServiceField): Promise<ServiceField>;
  updateServiceField(id: string, data: Partial<InsertServiceField>): Promise<ServiceField>;
  deleteServiceField(id: string): Promise<void>;

  getCustomers(): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(data: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, data: Partial<InsertCustomer>): Promise<Customer>;
  softDeleteCustomer(id: string, deletedBy: string): Promise<void>;
  getDeletedCustomers(): Promise<Customer[]>;
  restoreCustomer(id: string): Promise<void>;

  getCustomerCars(customerId: string): Promise<CustomerCar[]>;
  getAllCustomerCars(): Promise<CustomerCar[]>;
  getCustomerCar(id: string): Promise<CustomerCar | undefined>;
  createCustomerCar(data: InsertCustomerCar): Promise<CustomerCar>;
  updateCustomerCar(id: string, data: Partial<InsertCustomerCar>): Promise<CustomerCar>;
  softDeleteCustomerCar(id: string, deletedBy: string): Promise<void>;

  getVisits(): Promise<Visit[]>;
  getVisitsByCustomer(customerId: string): Promise<Visit[]>;
  getVisitsByCar(carId: string): Promise<Visit[]>;
  createVisit(data: InsertVisit): Promise<Visit>;
  getVisitsDueToday(): Promise<Visit[]>;
  markVisitReminded(id: string): Promise<void>;
  softDeleteVisit(id: string, deletedBy: string): Promise<void>;
  getDeletedVisits(): Promise<Visit[]>;
  restoreVisit(id: string): Promise<void>;

  getSetting(key: string): Promise<string | undefined>;
  setSetting(key: string, value: string): Promise<void>;

  getMessageTemplates(): Promise<MessageTemplate[]>;
  getDefaultTemplate(): Promise<MessageTemplate | undefined>;
  createMessageTemplate(data: InsertMessageTemplate): Promise<MessageTemplate>;
  updateMessageTemplate(id: string, data: Partial<InsertMessageTemplate>): Promise<MessageTemplate>;
  deleteMessageTemplate(id: string): Promise<void>;

  logActivity(entry: { userId: string; userName: string; action: string; entityType: string; entityId?: string; details?: string }): Promise<void>;
  getActivityLog(): Promise<ActivityLogEntry[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [result] = await db.select().from(users).where(eq(users.id, id));
    return result;
  }
  async getUserByUsername(username: string): Promise<User | undefined> {
    const [result] = await db.select().from(users).where(eq(users.username, username));
    return result;
  }
  async getUsers(): Promise<User[]> {
    return db.select().from(users);
  }
  async createUser(data: InsertUser): Promise<User> {
    const [result] = await db.insert(users).values(data).returning();
    return result;
  }
  async updateUser(id: string, data: Partial<User>): Promise<User> {
    const [result] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return result;
  }
  async addUserPoints(id: string, points: number): Promise<void> {
    const user = await this.getUser(id);
    if (user) {
      await db.update(users).set({ points: user.points + points }).where(eq(users.id, id));
    }
  }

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

  async getServices(): Promise<Service[]> {
    return db.select().from(services);
  }
  async getService(id: string): Promise<Service | undefined> {
    const [result] = await db.select().from(services).where(eq(services.id, id));
    return result;
  }
  async createService(data: InsertService): Promise<Service> {
    const [result] = await db.insert(services).values(data).returning();
    return result;
  }
  async updateService(id: string, data: Partial<InsertService>): Promise<Service> {
    const [result] = await db.update(services).set(data).where(eq(services.id, id)).returning();
    return result;
  }
  async deleteService(id: string): Promise<void> {
    await db.delete(serviceFields).where(eq(serviceFields.serviceId, id));
    await db.delete(services).where(eq(services.id, id));
  }

  async getServiceFields(serviceId: string): Promise<ServiceField[]> {
    return db.select().from(serviceFields).where(eq(serviceFields.serviceId, serviceId));
  }
  async getAllServiceFields(): Promise<ServiceField[]> {
    return db.select().from(serviceFields);
  }
  async createServiceField(data: InsertServiceField): Promise<ServiceField> {
    const [result] = await db.insert(serviceFields).values(data).returning();
    return result;
  }
  async updateServiceField(id: string, data: Partial<InsertServiceField>): Promise<ServiceField> {
    const [result] = await db.update(serviceFields).set(data).where(eq(serviceFields.id, id)).returning();
    return result;
  }
  async deleteServiceField(id: string): Promise<void> {
    await db.delete(serviceFields).where(eq(serviceFields.id, id));
  }

  async getCustomers(): Promise<Customer[]> {
    return db.select().from(customers).where(isNull(customers.deletedAt));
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
  async softDeleteCustomer(id: string, deletedBy: string): Promise<void> {
    await db.update(customers).set({ deletedAt: new Date(), deletedBy }).where(eq(customers.id, id));
  }
  async getDeletedCustomers(): Promise<Customer[]> {
    return db.select().from(customers).where(isNotNull(customers.deletedAt));
  }
  async restoreCustomer(id: string): Promise<void> {
    await db.update(customers).set({ deletedAt: null, deletedBy: null }).where(eq(customers.id, id));
  }

  async getCustomerCars(customerId: string): Promise<CustomerCar[]> {
    return db.select().from(customerCars).where(and(eq(customerCars.customerId, customerId), isNull(customerCars.deletedAt)));
  }
  async getAllCustomerCars(): Promise<CustomerCar[]> {
    return db.select().from(customerCars).where(isNull(customerCars.deletedAt));
  }
  async getCustomerCar(id: string): Promise<CustomerCar | undefined> {
    const [result] = await db.select().from(customerCars).where(eq(customerCars.id, id));
    return result;
  }
  async createCustomerCar(data: InsertCustomerCar): Promise<CustomerCar> {
    const [result] = await db.insert(customerCars).values(data).returning();
    return result;
  }
  async updateCustomerCar(id: string, data: Partial<InsertCustomerCar>): Promise<CustomerCar> {
    const [result] = await db.update(customerCars).set(data).where(eq(customerCars.id, id)).returning();
    return result;
  }
  async softDeleteCustomerCar(id: string, deletedBy: string): Promise<void> {
    await db.update(customerCars).set({ deletedAt: new Date(), deletedBy }).where(eq(customerCars.id, id));
  }

  async getVisits(): Promise<Visit[]> {
    return db.select().from(visits).where(isNull(visits.deletedAt));
  }
  async getVisitsByCustomer(customerId: string): Promise<Visit[]> {
    return db.select().from(visits).where(and(eq(visits.customerId, customerId), isNull(visits.deletedAt)));
  }
  async getVisitsByCar(carId: string): Promise<Visit[]> {
    return db.select().from(visits).where(and(eq(visits.carId, carId), isNull(visits.deletedAt)));
  }
  async createVisit(data: InsertVisit): Promise<Visit> {
    const [result] = await db.insert(visits).values(data).returning();
    return result;
  }
  async getVisitsDueToday(): Promise<Visit[]> {
    const today = new Date().toISOString().split("T")[0];
    const all = await db.select().from(visits).where(isNull(visits.deletedAt));
    return all.filter(v => v.nextReminderDate <= today && !v.reminded);
  }
  async markVisitReminded(id: string): Promise<void> {
    await db.update(visits).set({ reminded: true }).where(eq(visits.id, id));
  }
  async softDeleteVisit(id: string, deletedBy: string): Promise<void> {
    await db.update(visits).set({ deletedAt: new Date(), deletedBy }).where(eq(visits.id, id));
  }
  async getDeletedVisits(): Promise<Visit[]> {
    return db.select().from(visits).where(isNotNull(visits.deletedAt));
  }
  async restoreVisit(id: string): Promise<void> {
    await db.update(visits).set({ deletedAt: null, deletedBy: null }).where(eq(visits.id, id));
  }

  async getSetting(key: string): Promise<string | undefined> {
    const [result] = await db.select().from(appSettings).where(eq(appSettings.key, key));
    return result?.value;
  }
  async setSetting(key: string, value: string): Promise<void> {
    const existing = await this.getSetting(key);
    if (existing !== undefined) {
      await db.update(appSettings).set({ value }).where(eq(appSettings.key, key));
    } else {
      await db.insert(appSettings).values({ key, value });
    }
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

  async logActivity(entry: { userId: string; userName: string; action: string; entityType: string; entityId?: string; details?: string }): Promise<void> {
    await db.insert(activityLog).values(entry);
  }
  async getActivityLog(): Promise<ActivityLogEntry[]> {
    return db.select().from(activityLog);
  }
}

export const storage = new DatabaseStorage();
