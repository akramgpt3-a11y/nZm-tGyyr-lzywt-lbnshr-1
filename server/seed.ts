import { storage } from "./storage";
import { log } from "./index";

export async function seedDatabase() {
  try {
    const existingCarTypes = await storage.getCarTypes();
    if (existingCarTypes.length > 0) {
      log("Database already seeded, skipping", "seed");
      return;
    }

    log("Seeding database...", "seed");

    const carTypes = [
      { name: "تويوتا كامري" },
      { name: "تويوتا هاي لوكس" },
      { name: "هيونداي أكسنت" },
      { name: "نيسان باترول" },
      { name: "شيفروليه سلفرادو" },
    ];

    const createdCarTypes = [];
    for (const ct of carTypes) {
      const created = await storage.createCarType(ct);
      createdCarTypes.push(created);
    }

    const oilTypes = [
      { name: "موبيل 1 - 5W-30" },
      { name: "كاسترول إيدج - 5W-40" },
      { name: "شل هيلكس - 10W-40" },
      { name: "توتال كوارتز - 5W-30" },
    ];

    const createdOilTypes = [];
    for (const ot of oilTypes) {
      const created = await storage.createOilType(ot);
      createdOilTypes.push(created);
    }

    const rules = [
      { carTypeId: createdCarTypes[0].id, oilTypeId: createdOilTypes[0].id, monthsInterval: 6, kmInterval: 10000 },
      { carTypeId: createdCarTypes[1].id, oilTypeId: createdOilTypes[2].id, monthsInterval: 3, kmInterval: 5000 },
      { carTypeId: createdCarTypes[2].id, oilTypeId: createdOilTypes[1].id, monthsInterval: 4, kmInterval: 7000 },
      { carTypeId: createdCarTypes[3].id, oilTypeId: createdOilTypes[0].id, monthsInterval: 3, kmInterval: 5000 },
    ];

    for (const rule of rules) {
      await storage.createReminderRule(rule);
    }

    const today = new Date();

    const customers = [
      {
        name: "أحمد الشمري",
        phone: "0551234567",
        plateNumber: "أ ب ج 1234",
        carTypeId: createdCarTypes[0].id,
        oilTypeId: createdOilTypes[0].id,
        currentMileage: 45000,
        serviceDate: new Date(today.getFullYear(), today.getMonth() - 5, 15).toISOString().split("T")[0],
        nextReminderDate: new Date(today.getFullYear(), today.getMonth() + 1, 15).toISOString().split("T")[0],
        nextReminderMileage: 55000,
      },
      {
        name: "محمد العتيبي",
        phone: "0559876543",
        plateNumber: "ه و ز 5678",
        carTypeId: createdCarTypes[1].id,
        oilTypeId: createdOilTypes[2].id,
        currentMileage: 120000,
        serviceDate: new Date(today.getFullYear(), today.getMonth() - 2, 20).toISOString().split("T")[0],
        nextReminderDate: new Date(today.getFullYear(), today.getMonth() + 1, 20).toISOString().split("T")[0],
        nextReminderMileage: 125000,
      },
      {
        name: "عبدالله القحطاني",
        phone: "0542345678",
        plateNumber: "ح ط ي 9012",
        carTypeId: createdCarTypes[2].id,
        oilTypeId: createdOilTypes[1].id,
        currentMileage: 30000,
        serviceDate: today.toISOString().split("T")[0],
        nextReminderDate: today.toISOString().split("T")[0],
        nextReminderMileage: 37000,
      },
      {
        name: "فهد الدوسري",
        phone: "0533456789",
        plateNumber: "ك ل م 3456",
        carTypeId: createdCarTypes[3].id,
        oilTypeId: createdOilTypes[0].id,
        currentMileage: 85000,
        serviceDate: new Date(today.getFullYear(), today.getMonth() - 1, 10).toISOString().split("T")[0],
        nextReminderDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5).toISOString().split("T")[0],
        nextReminderMileage: 90000,
      },
    ];

    for (const customer of customers) {
      await storage.createCustomer(customer);
    }

    await storage.createMessageTemplate({
      name: "رسالة التذكير الأساسية",
      template: "مرحباً [اسم_العميل]، حان موعد تغيير زيت سيارتك [نوع_السيارة]. نوع الزيت: [نوع_الزيت]. نتشرف بزيارتكم!",
      isDefault: true,
    });

    await storage.createMessageTemplate({
      name: "رسالة مختصرة",
      template: "السلام عليكم [اسم_العميل]، تذكير بموعد تغيير الزيت لسيارتك [نوع_السيارة] (لوحة: [رقم_اللوحة]). شكراً لثقتكم!",
      isDefault: false,
    });

    log("Database seeded successfully", "seed");
  } catch (error) {
    log(`Seed error: ${error}`, "seed");
  }
}
