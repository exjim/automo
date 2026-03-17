import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCompanySchema, insertInquirySchema } from "@shared/schema";
import { ZodError, z } from "zod";
import session from "express-session";
import MemoryStore from "memorystore";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "automo2024!";

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const hashBuffer = Buffer.from(hash, "hex");
  const candidate = scryptSync(password, salt, 64);
  return hashBuffer.length === candidate.length && timingSafeEqual(hashBuffer, candidate);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const SessionStore = MemoryStore(session);
  app.use(
    session({
      secret: process.env.SESSION_SECRET!,
      resave: false,
      saveUninitialized: false,
      store: new SessionStore({ checkPeriod: 86400000 }),
      cookie: { maxAge: 24 * 60 * 60 * 1000 },
    })
  );

  app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      (req.session as any).isAdmin = true;
      (req.session as any).companyId = null;
      res.json({ success: true });
    } else {
      res.status(401).json({ message: "Invalid credentials" });
    }
  });

  app.get("/api/admin/check", (req, res) => {
    res.json({ isAdmin: !!(req.session as any).isAdmin });
  });

  app.post("/api/admin/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { identifier, password } = req.body;
      if (!identifier || !password) {
        return res.status(400).json({ message: "ID/Email and password required" });
      }
      if (identifier === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        (req.session as any).isAdmin = true;
        (req.session as any).companyId = null;
        return res.json({ success: true, isAdmin: true });
      }
      const company = await storage.getCompanyByEmail(identifier);
      if (!company || !company.password || !verifyPassword(password, company.password)) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      (req.session as any).companyId = company.id;
      (req.session as any).isAdmin = false;
      res.json({ success: true, companyId: company.id, companyName: company.companyName });
    } catch {
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.get("/api/auth/check", (req, res) => {
    const companyId = (req.session as any).companyId;
    res.json({ loggedIn: !!companyId, companyId: companyId || null });
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  function requireAdmin(req: any, res: any, next: any) {
    if (!(req.session as any).isAdmin) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  }

  function requireCompanyAuth(req: any, res: any, next: any) {
    if (!(req.session as any).companyId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  }

  app.post("/api/companies", async (req, res) => {
    try {
      const data = insertCompanySchema.parse(req.body);
      const existing = await storage.getCompanyByEmail(data.email);
      if (existing) {
        return res.status(400).json({ message: "Email already registered" });
      }
      if (data.password) {
        data.password = hashPassword(data.password);
      }
      const company = await storage.createCompany(data);
      (req.session as any).companyId = company.id;
      const { password: _, ...safeCompany } = company;
      res.status(201).json(safeCompany);
    } catch (e) {
      if (e instanceof ZodError) {
        res.status(400).json({ message: e.errors[0].message });
      } else {
        res.status(500).json({ message: "Failed to create company" });
      }
    }
  });

  app.get("/api/companies", requireAdmin, async (_req, res) => {
    try {
      const allCompanies = await storage.getAllCompanies();
      res.json(allCompanies);
    } catch {
      res.status(500).json({ message: "Failed to fetch companies" });
    }
  });

  app.get("/api/companies/:id", async (req, res) => {
    try {
      const isAdmin = !!(req.session as any).isAdmin;
      const sessionCompanyId = (req.session as any).companyId;
      if (!isAdmin && sessionCompanyId !== req.params.id) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      const company = await storage.getCompany(req.params.id);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }
      const { password: _, ...safeCompany } = company;
      res.json(safeCompany);
    } catch {
      res.status(500).json({ message: "Failed to fetch company" });
    }
  });

  app.post("/api/inquiries", async (req, res) => {
    try {
      const data = insertInquirySchema.parse(req.body);
      const sessionCompanyId = (req.session as any).companyId;
      if (sessionCompanyId) {
        data.companyId = sessionCompanyId;
      }
      const inquiry = await storage.createInquiry(data);
      res.status(201).json(inquiry);
    } catch (e) {
      if (e instanceof ZodError) {
        res.status(400).json({ message: e.errors[0].message });
      } else {
        res.status(500).json({ message: "Failed to create inquiry" });
      }
    }
  });

  app.get("/api/inquiries", requireAdmin, async (_req, res) => {
    try {
      const allInquiries = await storage.getAllInquiries();
      res.json(allInquiries);
    } catch {
      res.status(500).json({ message: "Failed to fetch inquiries" });
    }
  });

  app.get("/api/inquiries/:id", async (req, res) => {
    try {
      const inquiry = await storage.getInquiry(req.params.id);
      if (!inquiry) {
        return res.status(404).json({ message: "Inquiry not found" });
      }
      const isAdmin = !!(req.session as any).isAdmin;
      const companyId = (req.session as any).companyId;
      if (!isAdmin && inquiry.companyId !== companyId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      res.json(inquiry);
    } catch {
      res.status(500).json({ message: "Failed to fetch inquiry" });
    }
  });

  app.get("/api/my/company", requireCompanyAuth, async (req, res) => {
    try {
      const companyId = (req.session as any).companyId;
      const company = await storage.getCompany(companyId);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }
      const { password: _, ...safeCompany } = company;
      res.json(safeCompany);
    } catch {
      res.status(500).json({ message: "Failed to fetch company" });
    }
  });

  app.get("/api/my/inquiries", requireCompanyAuth, async (req, res) => {
    try {
      const companyId = (req.session as any).companyId;
      const companyInquiries = await storage.getInquiriesByCompany(companyId);
      res.json(companyInquiries);
    } catch {
      res.status(500).json({ message: "Failed to fetch inquiries" });
    }
  });

  app.get("/api/companies/:companyId/inquiries", requireAdmin, async (req, res) => {
    try {
      const companyInquiries = await storage.getInquiriesByCompany(req.params.companyId);
      res.json(companyInquiries);
    } catch {
      res.status(500).json({ message: "Failed to fetch inquiries" });
    }
  });

  app.get("/api/settings", async (_req, res) => {
    try {
      const allSettings = await storage.getAllSettings();
      const settingsMap: Record<string, string> = {};
      allSettings.forEach((s) => { settingsMap[s.key] = s.value; });
      res.json(settingsMap);
    } catch {
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  const ALLOWED_SETTING_KEYS = ["stat_partners", "stat_countries", "stat_products", "stat_years"];
  const settingsSchema = z.record(z.string(), z.string().min(1).max(50));

  app.put("/api/settings", requireAdmin, async (req, res) => {
    try {
      const parsed = settingsSchema.parse(req.body);
      for (const [key, value] of Object.entries(parsed)) {
        if (!ALLOWED_SETTING_KEYS.includes(key)) continue;
        await storage.upsertSetting(key, value);
      }
      const allSettings = await storage.getAllSettings();
      const settingsMap: Record<string, string> = {};
      allSettings.forEach((s) => { settingsMap[s.key] = s.value; });
      res.json(settingsMap);
    } catch {
      res.status(500).json({ message: "Failed to update settings" });
    }
  });

  app.get("/api/inquiries/:id/messages", async (req, res) => {
    try {
      const inquiry = await storage.getInquiry(req.params.id);
      if (!inquiry) {
        return res.status(404).json({ message: "Inquiry not found" });
      }
      const isAdmin = !!(req.session as any).isAdmin;
      const companyId = (req.session as any).companyId;
      if (!isAdmin && inquiry.companyId !== companyId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      const msgs = await storage.getMessagesByInquiry(req.params.id);
      res.json(msgs);
    } catch {
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post("/api/inquiries/:id/messages", async (req, res) => {
    try {
      const inquiry = await storage.getInquiry(req.params.id);
      if (!inquiry) {
        return res.status(404).json({ message: "Inquiry not found" });
      }
      const isAdmin = !!(req.session as any).isAdmin;
      const companyId = (req.session as any).companyId;
      if (!isAdmin && inquiry.companyId !== companyId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      const { content } = req.body;
      if (!content || typeof content !== "string" || content.trim().length === 0) {
        return res.status(400).json({ message: "Message content is required" });
      }
      let senderType: string;
      let senderName: string;
      if (isAdmin) {
        senderType = "admin";
        senderName = "AUTOMO";
      } else {
        const company = await storage.getCompany(companyId);
        senderType = "company";
        senderName = company?.companyName || "Company";
      }
      const message = await storage.createMessage({
        inquiryId: req.params.id,
        senderType,
        senderName,
        content: content.trim(),
      });
      res.status(201).json(message);
    } catch {
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  app.patch("/api/inquiries/:id/status", requireAdmin, async (req, res) => {
    try {
      const { status } = req.body;
      if (!status) {
        return res.status(400).json({ message: "Status is required" });
      }
      const inquiry = await storage.updateInquiryStatus(req.params.id, status);
      if (!inquiry) {
        return res.status(404).json({ message: "Inquiry not found" });
      }
      res.json(inquiry);
    } catch {
      res.status(500).json({ message: "Failed to update inquiry status" });
    }
  });

  app.get("/api/popups", async (_req, res) => {
    try {
      const activePopups = await storage.getActivePopups();
      res.json(activePopups);
    } catch {
      res.status(500).json({ message: "Failed to fetch popups" });
    }
  });

  app.get("/api/popups/all", requireAdmin, async (_req, res) => {
    try {
      const allPopups = await storage.getAllPopups();
      res.json(allPopups);
    } catch {
      res.status(500).json({ message: "Failed to fetch popups" });
    }
  });

  app.post("/api/popups", requireAdmin, async (req, res) => {
    try {
      const { imageData, description, sortOrder } = req.body;
      if (!imageData || !description) {
        return res.status(400).json({ message: "Image and description are required" });
      }
      const allPopups = await storage.getAllPopups();
      if (allPopups.length >= 4) {
        return res.status(400).json({ message: "Maximum 4 popups allowed" });
      }
      const popup = await storage.createPopup({
        imageData,
        description,
        sortOrder: String(sortOrder ?? allPopups.length),
        isActive: true,
      });
      res.status(201).json(popup);
    } catch {
      res.status(500).json({ message: "Failed to create popup" });
    }
  });

  app.delete("/api/popups/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deletePopup(req.params.id);
      res.json({ success: true });
    } catch {
      res.status(500).json({ message: "Failed to delete popup" });
    }
  });

  app.patch("/api/popups/:id/toggle", requireAdmin, async (req, res) => {
    try {
      const { isActive } = req.body;
      const popup = await storage.togglePopup(req.params.id, isActive);
      if (!popup) {
        return res.status(404).json({ message: "Popup not found" });
      }
      res.json(popup);
    } catch {
      res.status(500).json({ message: "Failed to update popup" });
    }
  });

  return httpServer;
}
