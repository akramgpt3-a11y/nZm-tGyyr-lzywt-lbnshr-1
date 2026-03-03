import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { whatsappManager } from "./whatsapp";
import { startReminderCron } from "./cron";
import {
  insertCarTypeSchema, insertServiceSchema, insertServiceFieldSchema,
  insertCustomerSchema, insertCustomerCarSchema, insertVisitSchema, insertMessageTemplateSchema,
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  startReminderCron();

  app.get("/api/car-types", async (_req, res) => {
    res.json(await storage.getCarTypes());
  });
  app.post("/api/car-types", async (req, res) => {
    const parsed = insertCarTypeSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    res.json(await storage.createCarType(parsed.data));
  });
  app.delete("/api/car-types/:id", async (req, res) => {
    await storage.deleteCarType(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/services", async (_req, res) => {
    res.json(await storage.getServices());
  });
  app.get("/api/services/:id", async (req, res) => {
    const svc = await storage.getService(req.params.id);
    if (!svc) return res.status(404).json({ message: "Service not found" });
    res.json(svc);
  });
  app.post("/api/services", async (req, res) => {
    const parsed = insertServiceSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    res.json(await storage.createService(parsed.data));
  });
  app.patch("/api/services/:id", async (req, res) => {
    res.json(await storage.updateService(req.params.id, req.body));
  });
  app.delete("/api/services/:id", async (req, res) => {
    await storage.deleteService(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/service-fields", async (_req, res) => {
    res.json(await storage.getAllServiceFields());
  });
  app.get("/api/service-fields/:serviceId", async (req, res) => {
    res.json(await storage.getServiceFields(req.params.serviceId));
  });
  app.post("/api/service-fields", async (req, res) => {
    const parsed = insertServiceFieldSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    res.json(await storage.createServiceField(parsed.data));
  });
  app.patch("/api/service-fields/:id", async (req, res) => {
    res.json(await storage.updateServiceField(req.params.id, req.body));
  });
  app.delete("/api/service-fields/:id", async (req, res) => {
    await storage.deleteServiceField(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/customers", async (_req, res) => {
    res.json(await storage.getCustomers());
  });
  app.get("/api/customers/:id", async (req, res) => {
    const customer = await storage.getCustomer(req.params.id);
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    res.json(customer);
  });
  app.post("/api/customers", async (req, res) => {
    const body = { ...req.body };
    if (body.phone) {
      const countryCode = await storage.getSetting("country_code") || "967";
      let phone = body.phone.trim().replace(/[^0-9]/g, "");
      if (!phone.startsWith(countryCode)) {
        phone = phone.replace(/^0+/, "");
        phone = countryCode + phone;
      }
      body.phone = phone;
    }
    const parsed = insertCustomerSchema.safeParse(body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    res.json(await storage.createCustomer(parsed.data));
  });
  app.patch("/api/customers/:id", async (req, res) => {
    res.json(await storage.updateCustomer(req.params.id, req.body));
  });
  app.delete("/api/customers/:id", async (req, res) => {
    await storage.deleteCustomer(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/customer-cars", async (_req, res) => {
    res.json(await storage.getAllCustomerCars());
  });
  app.get("/api/customer-cars/:customerId", async (req, res) => {
    res.json(await storage.getCustomerCars(req.params.customerId));
  });
  app.post("/api/customer-cars", async (req, res) => {
    const body = { ...req.body };
    if (typeof body.carTypeId === "string" && body.carTypeId.startsWith("__new__:")) {
      const newName = body.carTypeId.replace("__new__:", "").trim();
      if (newName) {
        const existing = (await storage.getCarTypes()).find(
          (c) => c.name.trim().toLowerCase() === newName.toLowerCase()
        );
        body.carTypeId = existing ? existing.id : (await storage.createCarType({ name: newName })).id;
      }
    }
    const parsed = insertCustomerCarSchema.safeParse(body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    res.json(await storage.createCustomerCar(parsed.data));
  });
  app.patch("/api/customer-cars/:id", async (req, res) => {
    res.json(await storage.updateCustomerCar(req.params.id, req.body));
  });

  app.get("/api/visits", async (_req, res) => {
    res.json(await storage.getVisits());
  });
  app.get("/api/visits/customer/:customerId", async (req, res) => {
    res.json(await storage.getVisitsByCustomer(req.params.customerId));
  });
  app.get("/api/visits/car/:carId", async (req, res) => {
    res.json(await storage.getVisitsByCar(req.params.carId));
  });
  app.post("/api/visits", async (req, res) => {
    const body = { ...req.body };

    if (!body.serviceDate) {
      body.serviceDate = new Date().toISOString().split("T")[0];
    }

    const service = body.serviceId ? await storage.getService(body.serviceId) : null;

    if (body.carId && body.mileageAtVisit) {
      await storage.updateCustomerCar(body.carId, { currentMileage: body.mileageAtVisit });
    }

    if (service && !body.nextReminderDate) {
      let reminderDate: Date;
      const currentMileage = body.mileageAtVisit ? Number(body.mileageAtVisit) : 0;
      if (body.carId && currentMileage > 0) {
        const carVisits = await storage.getVisitsByCar(body.carId);
        const visitsWithMileage = carVisits
          .filter(v => v.mileageAtVisit && v.mileageAtVisit > 0)
          .sort((a, b) => (a.serviceDate > b.serviceDate ? 1 : -1));

        let dailyKm = 0;
        if (visitsWithMileage.length > 0) {
          const oldest = visitsWithMileage[0];
          const oldestMileage = oldest.mileageAtVisit || 0;
          const totalKm = currentMileage - oldestMileage;
          const daysBetween = Math.max(1, Math.floor(
            (new Date().getTime() - new Date(oldest.serviceDate).getTime()) / (1000 * 60 * 60 * 24)
          ));
          dailyKm = totalKm > 0 ? totalKm / daysBetween : 0;
        }

        if (dailyKm > 0) {
          const daysUntilNextService = Math.floor(service.reminderKm / dailyKm);
          const predictedDays = Math.min(daysUntilNextService, service.reminderMonths * 30);
          reminderDate = new Date();
          reminderDate.setDate(reminderDate.getDate() + Math.max(1, predictedDays));
        } else {
          reminderDate = new Date();
          reminderDate.setMonth(reminderDate.getMonth() + service.reminderMonths);
        }
      } else {
        reminderDate = new Date();
        reminderDate.setMonth(reminderDate.getMonth() + service.reminderMonths);
      }
      body.nextReminderDate = reminderDate!.toISOString().split("T")[0];
    }
    if (!body.nextReminderDate) {
      const reminderDate = new Date();
      reminderDate.setMonth(reminderDate.getMonth() + 3);
      body.nextReminderDate = reminderDate.toISOString().split("T")[0];
    }

    if (service && body.mileageAtVisit) {
      body.nextReminderMileage = body.mileageAtVisit + service.reminderKm;
    }

    const parsed = insertVisitSchema.safeParse(body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    res.json(await storage.createVisit(parsed.data));
  });

  app.get("/api/settings/:key", async (req, res) => {
    const value = await storage.getSetting(req.params.key);
    res.json({ value: value || null });
  });
  app.put("/api/settings/:key", async (req, res) => {
    await storage.setSetting(req.params.key, req.body.value);
    res.json({ success: true });
  });

  app.get("/api/message-templates", async (_req, res) => {
    res.json(await storage.getMessageTemplates());
  });
  app.post("/api/message-templates", async (req, res) => {
    const parsed = insertMessageTemplateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    res.json(await storage.createMessageTemplate(parsed.data));
  });
  app.patch("/api/message-templates/:id", async (req, res) => {
    res.json(await storage.updateMessageTemplate(req.params.id, req.body));
  });
  app.delete("/api/message-templates/:id", async (req, res) => {
    await storage.deleteMessageTemplate(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/whatsapp/status", (_req, res) => {
    res.json(whatsappManager.getState());
  });
  app.post("/api/whatsapp/connect", async (_req, res) => {
    try {
      await whatsappManager.initialize();
      res.json({ success: true, message: "Connecting..." });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });
  app.post("/api/whatsapp/disconnect", async (_req, res) => {
    await whatsappManager.disconnect();
    res.json({ success: true });
  });

  app.post("/api/reminders/check-now", async (_req, res) => {
    try {
      const dueVisits = await storage.getVisitsDueToday();
      const allCustomers = await storage.getCustomers();
      const allServices = await storage.getServices();
      const carTypes = await storage.getCarTypes();
      const allCars = await storage.getAllCustomerCars();
      const template = await storage.getDefaultTemplate();
      const defaultMsg = "مرحباً [اسم_العميل]، حان موعد صيانة سيارتك [نوع_السيارة] ([اسم_الخدمة]). نتشرف بزيارتكم!";
      const messageTemplate = template?.template || defaultMsg;

      let sent = 0;
      for (const visit of dueVisits) {
        const customer = allCustomers.find(c => c.id === visit.customerId);
        if (!customer) continue;
        const service = allServices.find(s => s.id === visit.serviceId);
        const car = allCars.find(c => c.id === visit.carId);
        const carType = car ? carTypes.find(c => c.id === car.carTypeId) : undefined;

        let msg = messageTemplate;
        msg = msg.replace(/\[اسم_العميل\]/g, customer.name);
        msg = msg.replace(/\[نوع_السيارة\]/g, carType?.name || "");
        msg = msg.replace(/\[رقم_اللوحة\]/g, car?.plateNumber || "");
        msg = msg.replace(/\[الممشى\]/g, (car?.currentMileage || 0).toString());
        msg = msg.replace(/\[اسم_الخدمة\]/g, service?.name || "");

        const success = await whatsappManager.sendMessage(customer.phone, msg);
        if (success) {
          await storage.markVisitReminded(visit.id);
          sent++;
        }
      }
      res.json({ total: dueVisits.length, sent });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  return httpServer;
}
