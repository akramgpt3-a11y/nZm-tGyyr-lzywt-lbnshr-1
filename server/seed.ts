import { storage } from "./storage";
import { log } from "./index";

export async function seedDatabase() {
  try {
    const existingServices = await storage.getServices();
    if (existingServices.length > 0) {
      log("Database already seeded, skipping", "seed");
      return;
    }

    log("Seeding database...", "seed");

    const carTypesList = [
      "تويوتا كامري", "تويوتا هاي لوكس", "هيونداي أكسنت",
      "نيسان باترول", "شيفروليه سلفرادو", "هوندا أكورد",
    ];
    const createdCarTypes = [];
    for (const name of carTypesList) {
      const ct = await storage.createCarType({ name });
      createdCarTypes.push(ct);
    }

    const svc1 = await storage.createService({
      name: "تغيير زيت المحرك",
      icon: "oil-can",
      reminderMonths: 3,
      reminderKm: 5000,
      isActive: true,
      sortOrder: 0,
    });
    await storage.createServiceField({ serviceId: svc1.id, label: "نوع الزيت", fieldType: "dropdown", options: ["موبيل 1 - 5W-30", "كاسترول إيدج - 5W-40", "شل هيلكس - 10W-40", "توتال كوارتز - 5W-30"], required: true, sortOrder: 0 });
    await storage.createServiceField({ serviceId: svc1.id, label: "كمية الزيت (لتر)", fieldType: "number", options: [], required: false, sortOrder: 1 });
    await storage.createServiceField({ serviceId: svc1.id, label: "فلتر الزيت", fieldType: "dropdown", options: ["تم التغيير", "لم يتم"], required: false, sortOrder: 2 });

    const svc2 = await storage.createService({
      name: "تغيير الإطارات",
      icon: "tire",
      reminderMonths: 12,
      reminderKm: 40000,
      isActive: true,
      sortOrder: 1,
    });
    await storage.createServiceField({ serviceId: svc2.id, label: "عدد الإطارات", fieldType: "number", options: [], required: true, sortOrder: 0 });
    await storage.createServiceField({ serviceId: svc2.id, label: "مقاس الإطار", fieldType: "text", options: [], required: true, sortOrder: 1 });
    await storage.createServiceField({ serviceId: svc2.id, label: "ماركة الإطار", fieldType: "dropdown", options: ["بريدجستون", "ميشلان", "يوكوهاما", "دنلوب", "هانكوك"], required: false, sortOrder: 2 });

    const svc3 = await storage.createService({
      name: "زيت الجيربوكس",
      icon: "cogs",
      reminderMonths: 6,
      reminderKm: 20000,
      isActive: true,
      sortOrder: 2,
    });
    await storage.createServiceField({ serviceId: svc3.id, label: "نوع زيت الجيربوكس", fieldType: "dropdown", options: ["ATF", "CVT", "MTF", "أوتوماتيك"], required: true, sortOrder: 0 });

    const svc4 = await storage.createService({
      name: "تغيير الفلاتر",
      icon: "filter",
      reminderMonths: 6,
      reminderKm: 15000,
      isActive: true,
      sortOrder: 3,
    });
    await storage.createServiceField({ serviceId: svc4.id, label: "نوع الفلتر", fieldType: "dropdown", options: ["فلتر هواء", "فلتر مكيف", "فلتر بنزين", "فلتر زيت"], required: true, sortOrder: 0 });

    const today = new Date();
    const cust1 = await storage.createCustomer({
      name: "أحمد الشمري",
      phone: "0551234567",
      plateNumber: "أ ب ج 1234",
      carTypeId: createdCarTypes[0].id,
      currentMileage: 45000,
    });
    const cust2 = await storage.createCustomer({
      name: "محمد العتيبي",
      phone: "0559876543",
      plateNumber: "ه و ز 5678",
      carTypeId: createdCarTypes[1].id,
      currentMileage: 120000,
    });
    const cust3 = await storage.createCustomer({
      name: "عبدالله القحطاني",
      phone: "0542345678",
      plateNumber: "ح ط ي 9012",
      carTypeId: createdCarTypes[2].id,
      currentMileage: 30000,
    });
    const cust4 = await storage.createCustomer({
      name: "فهد الدوسري",
      phone: "0533456789",
      plateNumber: "ك ل م 3456",
      carTypeId: createdCarTypes[3].id,
      currentMileage: 85000,
    });

    await storage.createVisit({
      customerId: cust1.id,
      serviceId: svc1.id,
      visitData: { "نوع الزيت": "موبيل 1 - 5W-30", "كمية الزيت (لتر)": 4, "فلتر الزيت": "تم التغيير" },
      serviceDate: new Date(today.getFullYear(), today.getMonth() - 2, 15).toISOString().split("T")[0],
      nextReminderDate: new Date(today.getFullYear(), today.getMonth() + 1, 15).toISOString().split("T")[0],
      nextReminderMileage: 50000,
    });
    await storage.createVisit({
      customerId: cust2.id,
      serviceId: svc2.id,
      visitData: { "عدد الإطارات": 4, "مقاس الإطار": "265/70R17", "ماركة الإطار": "بريدجستون" },
      serviceDate: new Date(today.getFullYear(), today.getMonth() - 1, 10).toISOString().split("T")[0],
      nextReminderDate: new Date(today.getFullYear(), today.getMonth() + 11, 10).toISOString().split("T")[0],
      nextReminderMileage: 160000,
    });
    await storage.createVisit({
      customerId: cust3.id,
      serviceId: svc1.id,
      visitData: { "نوع الزيت": "كاسترول إيدج - 5W-40", "كمية الزيت (لتر)": 4, "فلتر الزيت": "تم التغيير" },
      serviceDate: today.toISOString().split("T")[0],
      nextReminderDate: today.toISOString().split("T")[0],
      nextReminderMileage: 35000,
    });
    await storage.createVisit({
      customerId: cust4.id,
      serviceId: svc3.id,
      visitData: { "نوع زيت الجيربوكس": "ATF" },
      serviceDate: new Date(today.getFullYear(), today.getMonth() - 5, 1).toISOString().split("T")[0],
      nextReminderDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3).toISOString().split("T")[0],
      nextReminderMileage: 105000,
    });

    await storage.createMessageTemplate({
      name: "رسالة التذكير الأساسية",
      template: "مرحباً [اسم_العميل]، حان موعد صيانة سيارتك [نوع_السيارة] ([اسم_الخدمة]). نتشرف بزيارتكم!",
      isDefault: true,
    });

    log("Database seeded successfully", "seed");
  } catch (error) {
    log(`Seed error: ${error}`, "seed");
  }
}
