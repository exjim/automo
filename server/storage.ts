import {
  type Company, type InsertCompany,
  type Inquiry, type InsertInquiry,
  type Message, type InsertMessage,
  type SiteSetting,
  type Popup, type InsertPopup,
  companies, inquiries, messages, siteSettings, popups,
} from "@shared/schema";
import { eq, asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db = drizzle(pool);

export interface IStorage {
  createCompany(company: InsertCompany): Promise<Company>;
  getCompany(id: string): Promise<Company | undefined>;
  getCompanyByEmail(email: string): Promise<Company | undefined>;
  getAllCompanies(): Promise<Company[]>;
  createInquiry(inquiry: InsertInquiry): Promise<Inquiry>;
  getInquiry(id: string): Promise<Inquiry | undefined>;
  getInquiriesByCompany(companyId: string): Promise<Inquiry[]>;
  getAllInquiries(): Promise<Inquiry[]>;
  updateInquiryStatus(id: string, status: string): Promise<Inquiry | undefined>;
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesByInquiry(inquiryId: string): Promise<Message[]>;
  getSetting(key: string): Promise<string | undefined>;
  getAllSettings(): Promise<SiteSetting[]>;
  upsertSetting(key: string, value: string): Promise<SiteSetting>;
  getAllPopups(): Promise<Popup[]>;
  getActivePopups(): Promise<Popup[]>;
  createPopup(popup: InsertPopup): Promise<Popup>;
  deletePopup(id: string): Promise<void>;
  togglePopup(id: string, isActive: boolean): Promise<Popup | undefined>;
}

export class DatabaseStorage implements IStorage {
  async createCompany(company: InsertCompany): Promise<Company> {
    const [result] = await db.insert(companies).values(company).returning();
    return result;
  }

  async getCompany(id: string): Promise<Company | undefined> {
    const [result] = await db.select().from(companies).where(eq(companies.id, id));
    return result;
  }

  async getCompanyByEmail(email: string): Promise<Company | undefined> {
    const [result] = await db.select().from(companies).where(eq(companies.email, email));
    return result;
  }

  async getAllCompanies(): Promise<Company[]> {
    return await db.select().from(companies);
  }

  async createInquiry(inquiry: InsertInquiry): Promise<Inquiry> {
    const [result] = await db.insert(inquiries).values(inquiry).returning();
    return result;
  }

  async getInquiry(id: string): Promise<Inquiry | undefined> {
    const [result] = await db.select().from(inquiries).where(eq(inquiries.id, id));
    return result;
  }

  async getInquiriesByCompany(companyId: string): Promise<Inquiry[]> {
    return await db.select().from(inquiries).where(eq(inquiries.companyId, companyId));
  }

  async getAllInquiries(): Promise<Inquiry[]> {
    return await db.select().from(inquiries);
  }

  async updateInquiryStatus(id: string, status: string): Promise<Inquiry | undefined> {
    const [result] = await db
      .update(inquiries)
      .set({ status })
      .where(eq(inquiries.id, id))
      .returning();
    return result;
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [result] = await db.insert(messages).values(message).returning();
    return result;
  }

  async getMessagesByInquiry(inquiryId: string): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.inquiryId, inquiryId));
  }

  async getSetting(key: string): Promise<string | undefined> {
    const [result] = await db.select().from(siteSettings).where(eq(siteSettings.key, key));
    return result?.value;
  }

  async getAllSettings(): Promise<SiteSetting[]> {
    return await db.select().from(siteSettings);
  }

  async upsertSetting(key: string, value: string): Promise<SiteSetting> {
    const existing = await this.getSetting(key);
    if (existing !== undefined) {
      const [result] = await db
        .update(siteSettings)
        .set({ value })
        .where(eq(siteSettings.key, key))
        .returning();
      return result;
    }
    const [result] = await db.insert(siteSettings).values({ key, value }).returning();
    return result;
  }

  async getAllPopups(): Promise<Popup[]> {
    return await db.select().from(popups).orderBy(asc(popups.sortOrder));
  }

  async getActivePopups(): Promise<Popup[]> {
    return await db.select().from(popups)
      .where(eq(popups.isActive, true))
      .orderBy(asc(popups.sortOrder));
  }

  async createPopup(popup: InsertPopup): Promise<Popup> {
    const [result] = await db.insert(popups).values(popup).returning();
    return result;
  }

  async deletePopup(id: string): Promise<void> {
    await db.delete(popups).where(eq(popups.id, id));
  }

  async togglePopup(id: string, isActive: boolean): Promise<Popup | undefined> {
    const [result] = await db
      .update(popups)
      .set({ isActive })
      .where(eq(popups.id, id))
      .returning();
    return result;
  }
}

export const storage = new DatabaseStorage();
