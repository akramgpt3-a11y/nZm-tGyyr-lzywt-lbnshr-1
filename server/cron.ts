import cron from "node-cron";
import { storage } from "./storage";
import { whatsappManager, sendSMS } from "./whatsapp";
import { log } from "./index";

function replaceTemplateVars(template: string, vars: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(vars)) {
    result = result.replace(new RegExp(`\\[${key}\\]`, "g"), value);
  }
  return result;
}

export function startReminderCron() {
  cron.schedule("0 9 * * *", async () => {
    log("Running daily reminder check...", "cron");

    try {
      const dueVisits = await storage.getVisitsDueToday();
      if (dueVisits.length === 0) {
        log("No visits due for reminders today", "cron");
        return;
      }

      const template = await storage.getDefaultTemplate();
      const allCustomers = await storage.getCustomers();
      const allServices = await storage.getServices();
      const carTypes = await storage.getCarTypes();
      const allCars = await storage.getAllCustomerCars();
      const defaultMsg = "مرحباً [اسم_العميل]، حان موعد صيانة سيارتك [نوع_السيارة] ([اسم_الخدمة]). نتشرف بزيارتكم!";
      const messageTemplate = template?.template || defaultMsg;

      for (const visit of dueVisits) {
        const customer = allCustomers.find(c => c.id === visit.customerId);
        if (!customer) continue;
        const service = allServices.find(s => s.id === visit.serviceId);
        const car = allCars.find(c => c.id === visit.carId);
        const carType = car ? carTypes.find(c => c.id === car.carTypeId) : undefined;

        const vars: Record<string, string> = {
          "اسم_العميل": customer.name,
          "نوع_السيارة": carType?.name || "",
          "رقم_اللوحة": car?.plateNumber || "",
          "الممشى": (car?.currentMileage || 0).toString(),
          "اسم_الخدمة": service?.name || "",
        };

        const message = replaceTemplateVars(messageTemplate, vars);
        const whatsappSent = await whatsappManager.sendMessage(customer.phone, message);
        if (!whatsappSent) {
          sendSMS(customer.phone, message);
        }

        await storage.markVisitReminded(visit.id);
        log(`Reminder sent to ${customer.name} (${customer.phone})`, "cron");
      }

      log(`Processed ${dueVisits.length} reminders`, "cron");
    } catch (error) {
      log(`Cron error: ${error}`, "cron");
    }
  });

  log("Reminder cron job scheduled (daily at 9 AM)", "cron");
}
