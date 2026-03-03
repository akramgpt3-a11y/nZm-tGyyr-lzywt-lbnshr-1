import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { whatsappManager } from "./whatsapp";
import { startReminderCron } from "./cron";
import { requireAuth, requireAdmin } from "./auth";
import bcrypt from "bcryptjs";
import {
  insertCarTypeSchema, insertServiceSchema, insertServiceFieldSchema,
  insertCustomerSchema, insertCustomerCarSchema, insertVisitSchema, insertMessageTemplateSchema,
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  startReminderCron();

  app.get("/api/car-types", requireAuth, async (_req, res) => {
    res.json(await storage.getCarTypes());
  });
  app.post("/api/car-types", requireAuth, async (req, res) => {
    const parsed = insertCarTypeSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    res.json(await storage.createCarType(parsed.data));
  });
  app.delete("/api/car-types/:id", requireAdmin, async (req, res) => {
    await storage.deleteCarType(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/services", requireAuth, async (_req, res) => {
    res.json(await storage.getServices());
  });
  app.get("/api/services/:id", requireAuth, async (req, res) => {
    const svc = await storage.getService(req.params.id);
    if (!svc) return res.status(404).json({ message: "Service not found" });
    res.json(svc);
  });
  app.post("/api/services", requireAdmin, async (req, res) => {
    const parsed = insertServiceSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    res.json(await storage.createService(parsed.data));
  });
  app.patch("/api/services/:id", requireAdmin, async (req, res) => {
    res.json(await storage.updateService(req.params.id, req.body));
  });
  app.delete("/api/services/:id", requireAdmin, async (req, res) => {
    await storage.deleteService(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/service-fields", requireAuth, async (_req, res) => {
    res.json(await storage.getAllServiceFields());
  });
  app.get("/api/service-fields/:serviceId", requireAuth, async (req, res) => {
    res.json(await storage.getServiceFields(req.params.serviceId));
  });
  app.post("/api/service-fields", requireAdmin, async (req, res) => {
    const parsed = insertServiceFieldSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    res.json(await storage.createServiceField(parsed.data));
  });
  app.patch("/api/service-fields/:id", requireAdmin, async (req, res) => {
    res.json(await storage.updateServiceField(req.params.id, req.body));
  });
  app.delete("/api/service-fields/:id", requireAdmin, async (req, res) => {
    await storage.deleteServiceField(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/customers", requireAuth, async (_req, res) => {
    res.json(await storage.getCustomers());
  });
  app.get("/api/customers/:id", requireAuth, async (req, res) => {
    const customer = await storage.getCustomer(req.params.id);
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    res.json(customer);
  });
  app.post("/api/customers", requireAuth, async (req, res) => {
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
    const result = await storage.createCustomer(parsed.data);
    const user = req.user as Express.User;
    await storage.logActivity({ userId: user.id, userName: user.name, action: "create", entityType: "customer", entityId: result.id, details: `إضافة عميل: ${result.name}` });
    res.json(result);
  });
  app.patch("/api/customers/:id", requireAuth, async (req, res) => {
    res.json(await storage.updateCustomer(req.params.id, req.body));
  });
  app.delete("/api/customers/:id", requireAuth, async (req, res) => {
    const user = req.user as Express.User;
    await storage.softDeleteCustomer(req.params.id, user.id);
    await storage.logActivity({ userId: user.id, userName: user.name, action: "delete", entityType: "customer", entityId: req.params.id, details: `حذف عميل` });
    res.json({ success: true });
  });

  app.get("/api/customer-cars", requireAuth, async (_req, res) => {
    res.json(await storage.getAllCustomerCars());
  });
  app.get("/api/customer-cars/:customerId", requireAuth, async (req, res) => {
    res.json(await storage.getCustomerCars(req.params.customerId));
  });
  app.post("/api/customer-cars", requireAuth, async (req, res) => {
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
  app.patch("/api/customer-cars/:id", requireAuth, async (req, res) => {
    res.json(await storage.updateCustomerCar(req.params.id, req.body));
  });

  app.get("/api/visits", requireAuth, async (_req, res) => {
    res.json(await storage.getVisits());
  });
  app.get("/api/visits/customer/:customerId", requireAuth, async (req, res) => {
    res.json(await storage.getVisitsByCustomer(req.params.customerId));
  });
  app.get("/api/visits/car/:carId", requireAuth, async (req, res) => {
    res.json(await storage.getVisitsByCar(req.params.carId));
  });
  app.post("/api/visits", requireAuth, async (req, res) => {
    const body = { ...req.body };
    const user = req.user as Express.User;

    if (!body.serviceDate) {
      body.serviceDate = new Date().toISOString().split("T")[0];
    }

    body.createdBy = user.id;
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
    const result = await storage.createVisit(parsed.data);

    await storage.addUserPoints(user.id, 1);
    await storage.logActivity({ userId: user.id, userName: user.name, action: "create", entityType: "visit", entityId: result.id, details: `تسجيل زيارة` });

    res.json(result);
  });

  app.patch("/api/visits/:id/reminder", requireAuth, async (req, res) => {
    const { nextReminderDate } = req.body;
    if (!nextReminderDate) return res.status(400).json({ message: "nextReminderDate required" });
    const allVisits = await storage.getVisits();
    const visit = allVisits.find(v => v.id === req.params.id);
    if (!visit) return res.status(404).json({ message: "Visit not found" });
    const { db: database } = await import("./db");
    const { visits: visitsTable } = await import("@shared/schema");
    const { eq } = await import("drizzle-orm");
    await database.update(visitsTable).set({ nextReminderDate, reminded: false }).where(eq(visitsTable.id, req.params.id));
    res.json({ success: true });
  });

  app.delete("/api/visits/:id", requireAuth, async (req, res) => {
    const user = req.user as Express.User;
    await storage.softDeleteVisit(req.params.id, user.id);
    await storage.logActivity({ userId: user.id, userName: user.name, action: "delete", entityType: "visit", entityId: req.params.id, details: `حذف زيارة` });
    res.json({ success: true });
  });

  app.get("/api/trash", requireAdmin, async (_req, res) => {
    const [deletedCustomers, deletedVisits] = await Promise.all([
      storage.getDeletedCustomers(),
      storage.getDeletedVisits(),
    ]);
    const allUsers = await storage.getUsers();
    const getUserName = (id: string | null) => allUsers.find(u => u.id === id)?.name || "غير معروف";
    res.json({
      customers: deletedCustomers.map(c => ({ ...c, deletedByName: getUserName(c.deletedBy) })),
      visits: deletedVisits.map(v => ({ ...v, deletedByName: getUserName(v.deletedBy) })),
    });
  });
  app.post("/api/trash/restore/:type/:id", requireAdmin, async (req, res) => {
    const { type, id } = req.params;
    if (type === "customer") await storage.restoreCustomer(id);
    else if (type === "visit") await storage.restoreVisit(id);
    else return res.status(400).json({ message: "Invalid type" });
    const user = req.user as Express.User;
    await storage.logActivity({ userId: user.id, userName: user.name, action: "restore", entityType: type, entityId: id, details: `استعادة من سلة المحذوفات` });
    res.json({ success: true });
  });

  app.get("/api/activity-log", requireAdmin, async (_req, res) => {
    res.json(await storage.getActivityLog());
  });

  app.get("/api/settings/:key", requireAuth, async (req, res) => {
    const value = await storage.getSetting(req.params.key);
    res.json({ value: value || null });
  });
  app.put("/api/settings/:key", requireAdmin, async (req, res) => {
    await storage.setSetting(req.params.key, req.body.value);
    res.json({ success: true });
  });

  app.get("/api/users", requireAdmin, async (_req, res) => {
    const allUsers = await storage.getUsers();
    res.json(allUsers.map(u => ({ ...u, passwordHash: undefined })));
  });
  app.post("/api/users", requireAdmin, async (req, res) => {
    const { username, password, name, role } = req.body;
    if (!username || !password || !name) return res.status(400).json({ message: "جميع الحقول مطلوبة" });
    const existing = await storage.getUserByUsername(username);
    if (existing) return res.status(400).json({ message: "اسم المستخدم موجود بالفعل" });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await storage.createUser({ username, passwordHash, name, role: role || "worker", isActive: true, onboardingComplete: true });
    res.json({ ...user, passwordHash: undefined });
  });
  app.patch("/api/users/:id", requireAdmin, async (req, res) => {
    const updates: any = {};
    if (req.body.name) updates.name = req.body.name;
    if (req.body.role) updates.role = req.body.role;
    if (req.body.isActive !== undefined) updates.isActive = req.body.isActive;
    if (req.body.password) updates.passwordHash = await bcrypt.hash(req.body.password, 10);
    const updated = await storage.updateUser(req.params.id, updates);
    res.json({ ...updated, passwordHash: undefined });
  });

  app.get("/api/message-templates", requireAuth, async (_req, res) => {
    res.json(await storage.getMessageTemplates());
  });
  app.post("/api/message-templates", requireAdmin, async (req, res) => {
    const parsed = insertMessageTemplateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    res.json(await storage.createMessageTemplate(parsed.data));
  });
  app.patch("/api/message-templates/:id", requireAdmin, async (req, res) => {
    res.json(await storage.updateMessageTemplate(req.params.id, req.body));
  });
  app.delete("/api/message-templates/:id", requireAdmin, async (req, res) => {
    await storage.deleteMessageTemplate(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/whatsapp/status", requireAuth, (_req, res) => {
    res.json(whatsappManager.getState());
  });
  app.post("/api/whatsapp/connect", requireAdmin, async (_req, res) => {
    try {
      await whatsappManager.initialize();
      res.json({ success: true, message: "Connecting..." });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });
  app.post("/api/whatsapp/disconnect", requireAdmin, async (_req, res) => {
    await whatsappManager.disconnect();
    res.json({ success: true });
  });

  app.post("/api/reminders/check-now", requireAdmin, async (_req, res) => {
    try {
      const dueVisits = await storage.getVisitsDueToday();
      const allCustomers = await storage.getCustomers();
      const allServices = await storage.getServices();
      const carTypesData = await storage.getCarTypes();
      const allCars = await storage.getAllCustomerCars();
      const template = await storage.getDefaultTemplate();
      const defaultMsg = "مرحباً [اسم_العميل]، حان موعد صيانة سيارتك [نوع_السيارة] ([اسم_الخدمة]). نتشرف بزيارتكم!\n\n(لإيقاف رسائل التذكير، أرسل: قف)";
      const messageTemplate = template?.template || defaultMsg;

      let sent = 0;
      for (const visit of dueVisits) {
        const customer = allCustomers.find(c => c.id === visit.customerId);
        if (!customer || customer.optOutReminders) continue;
        const service = allServices.find(s => s.id === visit.serviceId);
        const car = allCars.find(c => c.id === visit.carId);
        const carType = car ? carTypesData.find(c => c.id === car.carTypeId) : undefined;

        let msg = messageTemplate;
        msg = msg.replace(/\[اسم_العميل\]/g, customer.name);
        msg = msg.replace(/\[نوع_السيارة\]/g, carType?.name || "");
        msg = msg.replace(/\[رقم_اللوحة\]/g, car?.plateNumber || "");
        msg = msg.replace(/\[الممشى\]/g, (car?.currentMileage || 0).toString());
        msg = msg.replace(/\[اسم_الخدمة\]/g, service?.name || "");
        if (!msg.includes("لإيقاف رسائل التذكير")) {
          msg += "\n\n(لإيقاف رسائل التذكير، أرسل: قف)";
        }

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

  app.post("/api/support/message", requireAuth, async (req, res) => {
    const { type, message } = req.body;
    if (!type || !message) return res.status(400).json({ message: "جميع الحقول مطلوبة" });
    const user = req.user as Express.User;
    await storage.logActivity({ userId: user.id, userName: user.name, action: "support_message", entityType: "support", details: `[${type}] ${message}` });
    res.json({ success: true, message: "تم إرسال رسالتك بنجاح" });
  });

  app.get("/api/backup/export", requireAdmin, async (_req, res) => {
    const [allCustomers, allCars, allVisits, allServices, allFields, carTypesData, templates] = await Promise.all([
      storage.getCustomers(),
      storage.getAllCustomerCars(),
      storage.getVisits(),
      storage.getServices(),
      storage.getAllServiceFields(),
      storage.getCarTypes(),
      storage.getMessageTemplates(),
    ]);
    const backup = {
      exportDate: new Date().toISOString(),
      customers: allCustomers,
      customerCars: allCars,
      visits: allVisits,
      services: allServices,
      serviceFields: allFields,
      carTypes: carTypesData,
      messageTemplates: templates,
    };
    res.setHeader("Content-Disposition", `attachment; filename=backup_${new Date().toISOString().split("T")[0]}.json`);
    res.json(backup);
  });

  return httpServer;
}
