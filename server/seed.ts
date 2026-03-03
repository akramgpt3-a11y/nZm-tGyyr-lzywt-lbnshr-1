import { storage } from "./storage";
import { log } from "./index";
import bcrypt from "bcryptjs";

export async function seedDatabase() {
  try {
    const existingUsers = await storage.getUsers();
    if (existingUsers.length === 0) {
      log("Creating default users...", "seed");
      const adminHash = await bcrypt.hash("admin123", 10);
      await storage.createUser({ username: "admin", passwordHash: adminHash, name: "المدير", role: "admin", isActive: true });
      const workerHash = await bcrypt.hash("worker123", 10);
      await storage.createUser({ username: "worker", passwordHash: workerHash, name: "العامل", role: "worker", isActive: true });
      log("Default users created (admin/admin123, worker/worker123)", "seed");
    }

    const existingServices = await storage.getServices();
    if (existingServices.length > 0) {
      const existingCustomers = await storage.getCustomers();
      if (existingCustomers.length > 0) {
        log("Database already seeded, skipping", "seed");
        return;
      }
    }

    log("Seeding database...", "seed");

    const carTypesList = [
      "تويوتا كامري", "تويوتا هاي لوكس", "هيونداي أكسنت",
      "نيسان باترول", "شيفروليه سلفرادو", "هوندا أكورد",
    ];
    const createdCarTypes = [];
    const existingCT = await storage.getCarTypes();
    if (existingCT.length === 0) {
      for (const name of carTypesList) {
        const ct = await storage.createCarType({ name });
        createdCarTypes.push(ct);
      }
    } else {
      createdCarTypes.push(...existingCT);
    }

    let svc1, svc2, svc3, svc4;
    if (existingServices.length === 0) {
      svc1 = await storage.createService({
        name: "تغيير زيت المحرك", icon: "oil-can", reminderMonths: 3, reminderKm: 5000,
        isActive: true, sortOrder: 0, priceMode: "text", priceOptions: [],
      });
      await storage.createServiceField({ serviceId: svc1.id, label: "نوع الزيت", fieldType: "dropdown", options: ["موبيل 1 - 5W-30", "كاسترول إيدج - 5W-40", "شل هيلكس - 10W-40", "توتال كوارتز - 5W-30"], required: true, sortOrder: 0, validation: {} });
      await storage.createServiceField({ serviceId: svc1.id, label: "كمية الزيت (لتر)", fieldType: "number", options: [], required: false, sortOrder: 1, validation: { min: 1, max: 12 } });
      await storage.createServiceField({ serviceId: svc1.id, label: "فلتر الزيت", fieldType: "dropdown", options: ["تم التغيير", "لم يتم"], required: false, sortOrder: 2, validation: {} });

      svc2 = await storage.createService({
        name: "تغيير الإطارات", icon: "tire", reminderMonths: 12, reminderKm: 40000,
        isActive: true, sortOrder: 1, priceMode: "options", priceOptions: ["200", "350", "500", "750"],
      });
      await storage.createServiceField({ serviceId: svc2.id, label: "عدد الإطارات", fieldType: "number", options: [], required: true, sortOrder: 0, validation: { min: 1, max: 6 } });
      await storage.createServiceField({ serviceId: svc2.id, label: "مقاس الإطار", fieldType: "text", options: [], required: true, sortOrder: 1, validation: {} });
      await storage.createServiceField({ serviceId: svc2.id, label: "ماركة الإطار", fieldType: "dropdown", options: ["بريدجستون", "ميشلان", "يوكوهاما", "دنلوب", "هانكوك"], required: false, sortOrder: 2, validation: {} });

      svc3 = await storage.createService({
        name: "زيت الجيربوكس", icon: "cogs", reminderMonths: 6, reminderKm: 20000,
        isActive: true, sortOrder: 2, priceMode: "hidden", priceOptions: [],
      });
      await storage.createServiceField({ serviceId: svc3.id, label: "نوع زيت الجيربوكس", fieldType: "dropdown", options: ["ATF", "CVT", "MTF", "أوتوماتيك"], required: true, sortOrder: 0, validation: {} });

      svc4 = await storage.createService({
        name: "تغيير الفلاتر", icon: "filter", reminderMonths: 6, reminderKm: 15000,
        isActive: true, sortOrder: 3, priceMode: "text", priceOptions: [],
      });
      await storage.createServiceField({ serviceId: svc4.id, label: "نوع الفلتر", fieldType: "dropdown", options: ["فلتر هواء", "فلتر مكيف", "فلتر بنزين", "فلتر زيت"], required: true, sortOrder: 0, validation: {} });
    } else {
      svc1 = existingServices[0];
      svc2 = existingServices[1];
      svc3 = existingServices[2];
      svc4 = existingServices[3];
    }

    const today = new Date();
    const cust1 = await storage.createCustomer({ name: "أحمد الشمري", phone: "967551234567" });
    const cust2 = await storage.createCustomer({ name: "محمد العتيبي", phone: "967559876543" });
    const cust3 = await storage.createCustomer({ name: "عبدالله القحطاني", phone: "967542345678" });
    const cust4 = await storage.createCustomer({ name: "فهد الدوسري", phone: "967533456789" });

    const car1 = await storage.createCustomerCar({ customerId: cust1.id, carTypeId: createdCarTypes[0].id, plateNumber: "أ ب ج 1234", currentMileage: 45000 });
    const car2 = await storage.createCustomerCar({ customerId: cust2.id, carTypeId: createdCarTypes[1].id, plateNumber: "ه و ز 5678", currentMileage: 120000 });
    const car3 = await storage.createCustomerCar({ customerId: cust3.id, carTypeId: createdCarTypes[2].id, plateNumber: "ح ط ي 9012", currentMileage: 30000 });
    const car4a = await storage.createCustomerCar({ customerId: cust4.id, carTypeId: createdCarTypes[3].id, plateNumber: "ك ل م 3456", currentMileage: 85000 });
    const car4b = await storage.createCustomerCar({ customerId: cust4.id, carTypeId: createdCarTypes[4].id, plateNumber: "س ع د 7890", currentMileage: 15000 });

    if (svc1) {
      await storage.createVisit({
        customerId: cust1.id, carId: car1.id, serviceId: svc1.id,
        visitData: { "نوع الزيت": "موبيل 1 - 5W-30", "كمية الزيت (لتر)": 4, "فلتر الزيت": "تم التغيير" },
        mileageAtVisit: 45000, price: "150",
        serviceDate: new Date(today.getFullYear(), today.getMonth() - 2, 15).toISOString().split("T")[0],
        nextReminderDate: new Date(today.getFullYear(), today.getMonth() + 1, 15).toISOString().split("T")[0],
        nextReminderMileage: 50000,
      });
    }
    if (svc2) {
      await storage.createVisit({
        customerId: cust2.id, carId: car2.id, serviceId: svc2.id,
        visitData: { "عدد الإطارات": 4, "مقاس الإطار": "265/70R17", "ماركة الإطار": "بريدجستون" },
        mileageAtVisit: 120000, price: "500",
        serviceDate: new Date(today.getFullYear(), today.getMonth() - 1, 10).toISOString().split("T")[0],
        nextReminderDate: new Date(today.getFullYear(), today.getMonth() + 11, 10).toISOString().split("T")[0],
        nextReminderMileage: 160000,
      });
    }
    if (svc1) {
      await storage.createVisit({
        customerId: cust3.id, carId: car3.id, serviceId: svc1.id,
        visitData: { "نوع الزيت": "كاسترول إيدج - 5W-40", "كمية الزيت (لتر)": 4, "فلتر الزيت": "تم التغيير" },
        mileageAtVisit: 30000, price: "180",
        serviceDate: today.toISOString().split("T")[0],
        nextReminderDate: today.toISOString().split("T")[0],
        nextReminderMileage: 35000,
      });
    }
    if (svc3) {
      await storage.createVisit({
        customerId: cust4.id, carId: car4a.id, serviceId: svc3.id,
        visitData: { "نوع زيت الجيربوكس": "ATF" },
        mileageAtVisit: 85000,
        serviceDate: new Date(today.getFullYear(), today.getMonth() - 5, 1).toISOString().split("T")[0],
        nextReminderDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3).toISOString().split("T")[0],
        nextReminderMileage: 105000,
      });
    }

    const existing = await storage.getMessageTemplates();
    if (existing.length === 0) {
      await storage.createMessageTemplate({
        name: "رسالة التذكير الأساسية",
        template: "مرحباً [اسم_العميل]، حان موعد صيانة سيارتك [نوع_السيارة] ([اسم_الخدمة]). الممشى الحالي: [الممشى] كم. نتشرف بزيارتكم!\n\n(لإيقاف رسائل التذكير، أرسل: قف)",
        isDefault: true,
      });
    }

    await storage.setSetting("country_code", "967");
    await storage.setSetting("trial_start_date", new Date().toISOString().split("T")[0]);
    await storage.setSetting("trial_days", "60");
    await storage.setSetting("support_phone", "967770000000");

    log("Database seeded successfully", "seed");
  } catch (error) {
    log(`Seed error: ${error}`, "seed");
  }
}
