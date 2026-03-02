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
      const dueCustomers = await storage.getCustomersDueToday();
      if (dueCustomers.length === 0) {
        log("No customers due for reminders today", "cron");
        return;
      }

      const template = await storage.getDefaultTemplate();
      const carTypes = await storage.getCarTypes();
      const oilTypes = await storage.getOilTypes();

      const defaultMsg = "مرحباً [اسم_العميل]، حان موعد تغيير زيت سيارتك [نوع_السيارة]. نتشرف بزيارتكم!";
      const messageTemplate = template?.template || defaultMsg;

      for (const customer of dueCustomers) {
        const carType = carTypes.find(c => c.id === customer.carTypeId);
        const oilType = oilTypes.find(o => o.id === customer.oilTypeId);

        const vars: Record<string, string> = {
          "اسم_العميل": customer.name,
          "نوع_السيارة": carType?.name || "",
          "نوع_الزيت": oilType?.name || "",
          "رقم_اللوحة": customer.plateNumber,
          "الممشى": customer.currentMileage.toString(),
        };

        const message = replaceTemplateVars(messageTemplate, vars);

        const whatsappSent = await whatsappManager.sendMessage(customer.phone, message);

        if (!whatsappSent) {
          sendSMS(customer.phone, message);
        }

        await storage.markCustomerReminded(customer.id);
        log(`Reminder sent to ${customer.name} (${customer.phone})`, "cron");
      }

      log(`Processed ${dueCustomers.length} reminders`, "cron");
    } catch (error) {
      log(`Cron error: ${error}`, "cron");
    }
  });

  log("Reminder cron job scheduled (daily at 9 AM)", "cron");
}
