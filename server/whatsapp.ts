import pkg from "whatsapp-web.js";
const { Client, LocalAuth } = pkg;
import QRCode from "qrcode";
import { log } from "./index";

interface WhatsAppState {
  qrCode: string | null;
  isReady: boolean;
  isConnecting: boolean;
  phoneNumber: string | null;
}

class WhatsAppManager {
  private client: any = null;
  private state: WhatsAppState = {
    qrCode: null,
    isReady: false,
    isConnecting: false,
    phoneNumber: null,
  };

  getState(): WhatsAppState {
    return { ...this.state };
  }

  async initialize(): Promise<void> {
    if (this.client || this.state.isConnecting) return;

    this.state.isConnecting = true;

    try {
      this.client = new Client({
        authStrategy: new LocalAuth({ dataPath: ".wwebjs_auth" }),
        puppeteer: {
          headless: true,
          args: [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage",
            "--disable-gpu",
            "--single-process",
          ],
        },
      });

      this.client.on("qr", async (qr: string) => {
        try {
          this.state.qrCode = await QRCode.toDataURL(qr, { width: 300 });
          this.state.isReady = false;
          log("QR Code generated", "whatsapp");
        } catch (err) {
          log(`QR generation error: ${err}`, "whatsapp");
        }
      });

      this.client.on("ready", () => {
        this.state.isReady = true;
        this.state.isConnecting = false;
        this.state.qrCode = null;
        const info = this.client?.info;
        if (info) {
          this.state.phoneNumber = info.wid?.user || null;
        }
        log("WhatsApp client is ready", "whatsapp");
      });

      this.client.on("disconnected", (reason: string) => {
        this.state.isReady = false;
        this.state.isConnecting = false;
        this.state.qrCode = null;
        this.state.phoneNumber = null;
        this.client = null;
        log(`WhatsApp disconnected: ${reason}`, "whatsapp");
      });

      this.client.on("auth_failure", (msg: string) => {
        this.state.isReady = false;
        this.state.isConnecting = false;
        log(`WhatsApp auth failure: ${msg}`, "whatsapp");
      });

      await this.client.initialize();
    } catch (error) {
      this.state.isConnecting = false;
      log(`WhatsApp init error: ${error}`, "whatsapp");
      throw error;
    }
  }

  async sendMessage(phone: string, message: string): Promise<boolean> {
    if (!this.state.isReady || !this.client) {
      log("WhatsApp not ready, cannot send message", "whatsapp");
      return false;
    }

    try {
      let cleanPhone = phone.replace(/[^0-9]/g, "");
      if (!cleanPhone.startsWith("966")) {
        if (cleanPhone.startsWith("0")) {
          cleanPhone = "966" + cleanPhone.substring(1);
        } else {
          cleanPhone = "966" + cleanPhone;
        }
      }

      const chatId = cleanPhone + "@c.us";
      await this.client.sendMessage(chatId, message);
      log(`Message sent to ${cleanPhone}`, "whatsapp");
      return true;
    } catch (error) {
      log(`Send message error: ${error}`, "whatsapp");
      return false;
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      try {
        await this.client.destroy();
      } catch (e) {
        // ignore
      }
      this.client = null;
      this.state = {
        qrCode: null,
        isReady: false,
        isConnecting: false,
        phoneNumber: null,
      };
    }
  }
}

export const whatsappManager = new WhatsAppManager();

export function sendSMS(phone: string, message: string): boolean {
  log(`SMS placeholder: would send to ${phone}: ${message}`, "sms");
  return true;
}
