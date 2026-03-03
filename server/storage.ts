import { eq } from "drizzle-orm";
import { db } from "./db";
import {
  carTypes, services, serviceFields, customers, customerCars, visits, messageTemplates, appSettings,
  type CarType, type InsertCarType,
  type Service, type InsertService,
  type ServiceField, type InsertServiceField,
  type Customer, type InsertCustomer,
  type CustomerCar, type InsertCustomerCar,
  type Visit, type InsertVisit,
  type AppSetting,
  type MessageTemplate, type InsertMessageTemplate,
} from "@shared/schema";

export interface IStorage {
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
  deleteCustomer(id: string): Promise<void>;

  getCustomerCars(customerId: string): Promise<CustomerCar[]>;
  getAllCustomerCars(): Promise<CustomerCar[]>;
  getCustomerCar(id: string): Promise<CustomerCar | undefined>;
  createCustomerCar(data: InsertCustomerCar): Promise<CustomerCar>;
  updateCustomerCar(id: string, data: Partial<InsertCustomerCar>): Promise<CustomerCar>;

  getVisits(): Promise<Visit[]>;
  getVisitsByCustomer(customerId: string): Promise<Visit[]>;
  getVisitsByCar(carId: string): Promise<Visit[]>;
  createVisit(data: InsertVisit): Promise<Visit>;
  getVisitsDueToday(): Promise<Visit[]>;
  markVisitReminded(id: string): Promise<void>;

  getSetting(key: string): Promise<string | undefined>;
  setSetting(key: string, value: string): Promise<void>;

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

  async getCustomerCars(customerId: string): Promise<CustomerCar[]> {
    return db.select().from(customerCars).where(eq(customerCars.customerId, customerId));
  }
  async getAllCustomerCars(): Promise<CustomerCar[]> {
    return db.select().from(customerCars);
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

  async getVisits(): Promise<Visit[]> {
    return db.select().from(visits);
  }
  async getVisitsByCustomer(customerId: string): Promise<Visit[]> {
    return db.select().from(visits).where(eq(visits.customerId, customerId));
  }
  async getVisitsByCar(carId: string): Promise<Visit[]> {
    return db.select().from(visits).where(eq(visits.carId, carId));
  }
  async createVisit(data: InsertVisit): Promise<Visit> {
    const [result] = await db.insert(visits).values(data).returning();
    return result;
  }
  async getVisitsDueToday(): Promise<Visit[]> {
    const today = new Date().toISOString().split("T")[0];
    const all = await db.select().from(visits);
    return all.filter(v => v.nextReminderDate <= today && !v.reminded);
  }
  async markVisitReminded(id: string): Promise<void> {
    await db.update(visits).set({ reminded: true }).where(eq(visits.id, id));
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
}

export const storage = new DatabaseStorage();
