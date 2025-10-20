import { 
  type Template, 
  type InsertTemplate,
  type Consultation,
  type InsertConsultation,
  type Booking,
  type InsertBooking,
  type Order,
  type InsertOrder,
  type CartItem,
  type InsertCartItem,
  type User,
  type UpsertUser,
  type UserTemplate,
  type InsertUserTemplate,
  type TemplateData,
  type InsertTemplateData,
  templates,
  consultations,
  bookings,
  orders,
  cartItems,
  users,
  userTemplates,
  templateData,
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  getTemplates(): Promise<Template[]>;
  getTemplate(id: string): Promise<Template | undefined>;
  createTemplate(template: InsertTemplate): Promise<Template>;
  
  getConsultations(): Promise<Consultation[]>;
  getConsultation(id: string): Promise<Consultation | undefined>;
  createConsultation(consultation: InsertConsultation): Promise<Consultation>;
  
  getBookings(): Promise<Booking[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  
  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string, paymentToken?: string): Promise<Order | undefined>;
  
  getUserTemplates(userId: string): Promise<(UserTemplate & { template: Template })[]>;
  createUserTemplate(userTemplate: InsertUserTemplate): Promise<UserTemplate>;
  
  getTemplateData(userTemplateId: string): Promise<TemplateData[]>;
  saveTemplateData(data: InsertTemplateData): Promise<TemplateData>;
  updateTemplateData(id: string, fieldValue: string): Promise<TemplateData | undefined>;
  
  getCartItems(): Promise<CartItem[]>;
  addCartItem(item: InsertCartItem): Promise<CartItem>;
  removeCartItem(id: string): Promise<void>;
  clearCart(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getTemplates(): Promise<Template[]> {
    return await db.select().from(templates);
  }

  async getTemplate(id: string): Promise<Template | undefined> {
    const [template] = await db.select().from(templates).where(eq(templates.id, id));
    return template || undefined;
  }

  async createTemplate(insertTemplate: InsertTemplate): Promise<Template> {
    const [template] = await db
      .insert(templates)
      .values(insertTemplate)
      .returning();
    return template;
  }

  async getConsultations(): Promise<Consultation[]> {
    return await db.select().from(consultations);
  }

  async getConsultation(id: string): Promise<Consultation | undefined> {
    const [consultation] = await db.select().from(consultations).where(eq(consultations.id, id));
    return consultation || undefined;
  }

  async createConsultation(insertConsultation: InsertConsultation): Promise<Consultation> {
    const [consultation] = await db
      .insert(consultations)
      .values(insertConsultation)
      .returning();
    return consultation;
  }

  async getBookings(): Promise<Booking[]> {
    return await db.select().from(bookings);
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const [booking] = await db
      .insert(bookings)
      .values(insertBooking)
      .returning();
    return booking;
  }

  async getOrders(): Promise<Order[]> {
    return await db.select().from(orders);
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const [order] = await db
      .insert(orders)
      .values(insertOrder)
      .returning();
    return order;
  }

  async updateOrderStatus(id: string, status: string, paymentToken?: string): Promise<Order | undefined> {
    const [order] = await db
      .update(orders)
      .set({ status, paymentToken })
      .where(eq(orders.id, id))
      .returning();
    return order || undefined;
  }

  async getUserTemplates(userId: string): Promise<(UserTemplate & { template: Template })[]> {
    const results = await db
      .select({
        userTemplate: userTemplates,
        template: templates,
      })
      .from(userTemplates)
      .leftJoin(templates, eq(userTemplates.templateId, templates.id))
      .where(eq(userTemplates.userId, userId));

    return results.map(r => ({
      ...r.userTemplate,
      template: r.template!,
    }));
  }

  async createUserTemplate(insertUserTemplate: InsertUserTemplate): Promise<UserTemplate> {
    const [userTemplate] = await db
      .insert(userTemplates)
      .values(insertUserTemplate)
      .returning();
    return userTemplate;
  }

  async getTemplateData(userTemplateId: string): Promise<TemplateData[]> {
    return await db
      .select()
      .from(templateData)
      .where(eq(templateData.userTemplateId, userTemplateId));
  }

  async saveTemplateData(data: InsertTemplateData): Promise<TemplateData> {
    const [saved] = await db
      .insert(templateData)
      .values(data)
      .onConflictDoUpdate({
        target: [templateData.userTemplateId, templateData.fieldName],
        set: {
          fieldValue: data.fieldValue,
          updatedAt: new Date(),
        },
      })
      .returning();
    return saved;
  }

  async updateTemplateData(id: string, fieldValue: string): Promise<TemplateData | undefined> {
    const [updated] = await db
      .update(templateData)
      .set({ fieldValue, updatedAt: new Date() })
      .where(eq(templateData.id, id))
      .returning();
    return updated || undefined;
  }

  async getCartItems(): Promise<CartItem[]> {
    return await db.select().from(cartItems);
  }

  async addCartItem(insertItem: InsertCartItem): Promise<CartItem> {
    const [item] = await db
      .insert(cartItems)
      .values(insertItem)
      .returning();
    return item;
  }

  async removeCartItem(id: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.id, id));
  }

  async clearCart(): Promise<void> {
    await db.delete(cartItems);
  }
}

export const storage = new DatabaseStorage();
