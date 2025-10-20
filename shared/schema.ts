import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb, index, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

export const templates = pgTable("templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(),
  formats: text("formats").array().notNull(),
  previewImage: text("preview_image"),
});

export const consultations = pgTable("consultations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  consultantName: text("consultant_name").notNull(),
  consultantPhoto: text("consultant_photo"),
  specialty: text("specialty").notNull(),
  rating: integer("rating").notNull(),
  hourlyRate: integer("hourly_rate").notNull(),
  availableDays: text("available_days").array().notNull(),
  availableHours: text("available_hours").array().notNull(),
});

export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  consultationId: varchar("consultation_id").notNull(),
  orderId: varchar("order_id"),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  serviceType: text("service_type").notNull(),
  notes: text("notes"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  email: varchar("email").unique(),
  username: varchar("username").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  items: text("items").notNull(),
  total: integer("total").notNull(),
  status: text("status").notNull().default("pending"),
  paymentToken: text("payment_token"),
  purchaseType: text("purchase_type").notNull().default("quick"),
  itemType: text("item_type").notNull().default("templates"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userTemplates = pgTable("user_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  templateId: varchar("template_id").notNull(),
  orderId: varchar("order_id").notNull(),
  purchasedAt: timestamp("purchased_at").defaultNow(),
});

export const templateData = pgTable("template_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userTemplateId: varchar("user_template_id").notNull(),
  fieldName: text("field_name").notNull(),
  fieldValue: text("field_value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  uniqueUserTemplateField: unique().on(table.userTemplateId, table.fieldName),
}));

export const cartItems = pgTable("cart_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  templateId: varchar("template_id").notNull(),
  quantity: integer("quantity").notNull().default(1),
});

export const insertTemplateSchema = createInsertSchema(templates).omit({
  id: true,
});

export const insertConsultationSchema = createInsertSchema(consultations).omit({
  id: true,
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
}).extend({
  customerEmail: z.string().email(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
}).extend({
  email: z.string().email().optional(),
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
}).extend({
  customerEmail: z.string().email(),
});

export const insertUserTemplateSchema = createInsertSchema(userTemplates).omit({
  id: true,
  purchasedAt: true,
});

export const insertTemplateDataSchema = createInsertSchema(templateData).omit({
  id: true,
  updatedAt: true,
});

export const insertCartItemSchema = createInsertSchema(cartItems).omit({
  id: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = typeof users.$inferInsert;

export type Template = typeof templates.$inferSelect;
export type InsertTemplate = z.infer<typeof insertTemplateSchema>;

export type Consultation = typeof consultations.$inferSelect;
export type InsertConsultation = z.infer<typeof insertConsultationSchema>;

export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;

export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

export type UserTemplate = typeof userTemplates.$inferSelect;
export type InsertUserTemplate = z.infer<typeof insertUserTemplateSchema>;

export type TemplateData = typeof templateData.$inferSelect;
export type InsertTemplateData = z.infer<typeof insertTemplateDataSchema>;

export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = z.infer<typeof insertCartItemSchema>;
