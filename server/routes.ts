import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { whatsappManager } from "./whatsapp";
import { startReminderCron } from "./cron";
import {
  insertCarTypeSchema, insertOilTypeSchema, insertReminderRuleSchema,
  insertCustomerSchema, insertMessageTemplateSchema,
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  startReminderCron();

  app.get("/api/car-types", async (_req, res) => {
    const types = await storage.getCarTypes();
    res.json(types);
  });

  app.post("/api/car-types", async (req, res) => {
    const parsed = insertCarTypeSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const result = await storage.createCarType(parsed.data);
    res.json(result);
  });

  app.delete("/api/car-types/:id", async (req, res) => {
    await storage.deleteCarType(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/oil-types", async (_req, res) => {
    const types = await storage.getOilTypes();
    res.json(types);
  });

  app.post("/api/oil-types", async (req, res) => {
    const parsed = insertOilTypeSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const result = await storage.createOilType(parsed.data);
    res.json(result);
  });

  app.delete("/api/oil-types/:id", async (req, res) => {
    await storage.deleteOilType(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/reminder-rules", async (_req, res) => {
    const rules = await storage.getReminderRules();
    res.json(rules);
  });

  app.post("/api/reminder-rules", async (req, res) => {
    const parsed = insertReminderRuleSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const result = await storage.createReminderRule(parsed.data);
    res.json(result);
  });

  app.patch("/api/reminder-rules/:id", async (req, res) => {
    const result = await storage.updateReminderRule(req.params.id, req.body);
    res.json(result);
  });

  app.delete("/api/reminder-rules/:id", async (req, res) => {
    await storage.deleteReminderRule(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/customers", async (_req, res) => {
    const list = await storage.getCustomers();
    res.json(list);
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
        if (existing) {
          body.carTypeId = existing.id;
        } else {
          const created = await storage.createCarType({ name: newName });
          body.carTypeId = created.id;
        }
      }
    }

    if (typeof body.oilTypeId === "string" && body.oilTypeId.startsWith("__new__:")) {
      const newName = body.oilTypeId.replace("__new__:", "").trim();
      if (newName) {
        const existing = (await storage.getOilTypes()).find(
          (o) => o.name.trim().toLowerCase() === newName.toLowerCase()
        );
        if (existing) {
          body.oilTypeId = existing.id;
        } else {
          const created = await storage.createOilType({ name: newName });
          body.oilTypeId = created.id;
        }
      }
    }

    const parsed = insertCustomerSchema.safeParse(body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });

    const data = { ...parsed.data };

    if (!data.serviceDate) {
      data.serviceDate = new Date().toISOString().split("T")[0];
    }

    const rules = await storage.getReminderRules();
    const matchingRule = rules.find(
      (r) => r.carTypeId === data.carTypeId && r.oilTypeId === data.oilTypeId
    );

    const today = new Date();
    if (matchingRule) {
      const reminderDate = new Date(today);
      reminderDate.setMonth(reminderDate.getMonth() + matchingRule.monthsInterval);
      data.nextReminderDate = reminderDate.toISOString().split("T")[0];
      data.nextReminderMileage = data.currentMileage + matchingRule.kmInterval;
    } else if (!data.nextReminderDate) {
      const reminderDate = new Date(today);
      reminderDate.setMonth(reminderDate.getMonth() + 3);
      data.nextReminderDate = reminderDate.toISOString().split("T")[0];
      data.nextReminderMileage = data.currentMileage + 5000;
    }

    const result = await storage.createCustomer(data);
    res.json(result);
  });

  app.patch("/api/customers/:id", async (req, res) => {
    const result = await storage.updateCustomer(req.params.id, req.body);
    res.json(result);
  });

  app.delete("/api/customers/:id", async (req, res) => {
    await storage.deleteCustomer(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/message-templates", async (_req, res) => {
    const templates = await storage.getMessageTemplates();
    res.json(templates);
  });

  app.post("/api/message-templates", async (req, res) => {
    const parsed = insertMessageTemplateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const result = await storage.createMessageTemplate(parsed.data);
    res.json(result);
  });

  app.patch("/api/message-templates/:id", async (req, res) => {
    const result = await storage.updateMessageTemplate(req.params.id, req.body);
    res.json(result);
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

  app.post("/api/whatsapp/send-test", async (req, res) => {
    const { phone, message } = req.body;
    if (!phone || !message) return res.status(400).json({ message: "Phone and message required" });
    const sent = await whatsappManager.sendMessage(phone, message);
    res.json({ success: sent });
  });

  app.post("/api/reminders/check-now", async (_req, res) => {
    try {
      const dueCustomers = await storage.getCustomersDueToday();
      const carTypes = await storage.getCarTypes();
      const oilTypes = await storage.getOilTypes();
      const template = await storage.getDefaultTemplate();
      const defaultMsg = "مرحباً [اسم_العميل]، حان موعد تغيير زيت سيارتك [نوع_السيارة]. نتشرف بزيارتكم!";
      const messageTemplate = template?.template || defaultMsg;

      let sent = 0;
      for (const customer of dueCustomers) {
        const carType = carTypes.find(c => c.id === customer.carTypeId);
        const oilType = oilTypes.find(o => o.id === customer.oilTypeId);

        let msg = messageTemplate;
        msg = msg.replace(/\[اسم_العميل\]/g, customer.name);
        msg = msg.replace(/\[نوع_السيارة\]/g, carType?.name || "");
        msg = msg.replace(/\[نوع_الزيت\]/g, oilType?.name || "");
        msg = msg.replace(/\[رقم_اللوحة\]/g, customer.plateNumber);
        msg = msg.replace(/\[الممشى\]/g, customer.currentMileage.toString());

        const success = await whatsappManager.sendMessage(customer.phone, msg);
        if (success) {
          await storage.markCustomerReminded(customer.id);
          sent++;
        }
      }

      res.json({ total: dueCustomers.length, sent });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  return httpServer;
}
