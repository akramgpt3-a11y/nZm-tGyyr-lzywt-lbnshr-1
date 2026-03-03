import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { whatsappManager } from "./whatsapp";
import { startReminderCron } from "./cron";
import {
  insertCarTypeSchema, insertServiceSchema, insertServiceFieldSchema,
  insertCustomerSchema, insertVisitSchema, insertMessageTemplateSchema,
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

    if (typeof body.carTypeId === "string" && body.carTypeId.startsWith("__new__:")) {
      const newName = body.carTypeId.replace("__new__:", "").trim();
      if (newName) {
        const existing = (await storage.getCarTypes()).find(
          (c) => c.name.trim().toLowerCase() === newName.toLowerCase()
        );
        body.carTypeId = existing ? existing.id : (await storage.createCarType({ name: newName })).id;
      }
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

  app.get("/api/visits", async (_req, res) => {
    res.json(await storage.getVisits());
  });
  app.get("/api/visits/customer/:customerId", async (req, res) => {
    res.json(await storage.getVisitsByCustomer(req.params.customerId));
  });
  app.post("/api/visits", async (req, res) => {
    const body = { ...req.body };

    if (!body.serviceDate) {
      body.serviceDate = new Date().toISOString().split("T")[0];
    }

    const service = body.serviceId ? await storage.getService(body.serviceId) : null;
    if (service && !body.nextReminderDate) {
      const reminderDate = new Date();
      reminderDate.setMonth(reminderDate.getMonth() + service.reminderMonths);
      body.nextReminderDate = reminderDate.toISOString().split("T")[0];
    }
    if (!body.nextReminderDate) {
      const reminderDate = new Date();
      reminderDate.setMonth(reminderDate.getMonth() + 3);
      body.nextReminderDate = reminderDate.toISOString().split("T")[0];
    }

    if (service && body.currentMileage) {
      body.nextReminderMileage = body.currentMileage + service.reminderKm;
      delete body.currentMileage;
    } else {
      delete body.currentMileage;
    }

    const parsed = insertVisitSchema.safeParse(body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    res.json(await storage.createVisit(parsed.data));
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
      const template = await storage.getDefaultTemplate();
      const defaultMsg = "مرحباً [اسم_العميل]، حان موعد صيانة سيارتك [نوع_السيارة] ([اسم_الخدمة]). نتشرف بزيارتكم!";
      const messageTemplate = template?.template || defaultMsg;

      let sent = 0;
      for (const visit of dueVisits) {
        const customer = allCustomers.find(c => c.id === visit.customerId);
        if (!customer) continue;
        const service = allServices.find(s => s.id === visit.serviceId);
        const carType = carTypes.find(c => c.id === customer.carTypeId);

        let msg = messageTemplate;
        msg = msg.replace(/\[اسم_العميل\]/g, customer.name);
        msg = msg.replace(/\[نوع_السيارة\]/g, carType?.name || "");
        msg = msg.replace(/\[رقم_اللوحة\]/g, customer.plateNumber);
        msg = msg.replace(/\[الممشى\]/g, customer.currentMileage.toString());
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
