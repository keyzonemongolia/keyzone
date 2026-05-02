import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).unique(),
  passwordHash: varchar("passwordHash", { length: 255 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  shortDescription: text("shortDescription"),
  description: text("description"),
  imageUrl: varchar("imageUrl", { length: 500 }),
  priceMnt: int("priceMnt").notNull(),
  originalPriceMnt: int("originalPriceMnt"),
  category: varchar("category", { length: 100 }).notNull(),
  status: mysqlEnum("status", ["active", "inactive", "coming_soon"]).default("active").notNull(),
  featured: int("featured").default(0).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

export const cartItems = mysqlTable("cartItems", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  productId: int("productId").notNull(),
  quantity: int("quantity").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = typeof cartItems.$inferInsert;

export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  referenceCode: varchar("referenceCode", { length: 50 }).notNull().unique(),
  userId: int("userId").notNull(),
  productId: int("productId").notNull(),
  quantity: int("quantity").default(1).notNull(),
  totalPrice: int("totalPrice").notNull(),
  status: mysqlEnum("status", ["pending", "payment_verifying", "payment_verified", "form_pending", "form_submitted", "processing", "completed", "rejected", "need_correction", "cancelled"]).default("pending").notNull(),
  customerEmail: varchar("customerEmail", { length: 320 }),
  customerName: varchar("customerName", { length: 255 }),
  customerPhone: varchar("customerPhone", { length: 50 }),
  accountEmail: varchar("accountEmail", { length: 320 }),
  sessionJson: text("sessionJson"),
  notes: text("notes"),
  adminNotes: text("adminNotes"),
  paidAt: timestamp("paidAt"),
  paymentVerifiedAt: timestamp("paymentVerifiedAt"),
  formSubmittedAt: timestamp("formSubmittedAt"),
  activatedAt: timestamp("activatedAt"),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

export const testimonials = mysqlTable("testimonials", {
  id: int("id").autoincrement().primaryKey(),
  customerName: varchar("customerName", { length: 255 }).notNull(),
  content: text("content").notNull(),
  rating: int("rating").default(5).notNull(),
  productName: varchar("productName", { length: 255 }),
  isVisible: int("isVisible").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Testimonial = typeof testimonials.$inferSelect;
export type InsertTestimonial = typeof testimonials.$inferInsert;

export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  type: mysqlEnum("type", ["order_confirmed", "order_rejected", "order_activated", "order_need_correction", "order_processing", "general"]).default("general").notNull(),
  orderId: int("orderId"),
  referenceCode: varchar("referenceCode", { length: 50 }),
  isRead: int("isRead").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * CDK Orders from Kinguin — each order contains multiple tokens.
 */
export const cdkOrders = mysqlTable("cdkOrders", {
  id: int("id").autoincrement().primaryKey(),
  kinguinOrderId: varchar("kinguinOrderId", { length: 100 }).notNull(),
  productId: int("productId").notNull(),
  totalTokens: int("totalTokens").default(0).notNull(),
  usedTokens: int("usedTokens").default(0).notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CdkOrder = typeof cdkOrders.$inferSelect;
export type InsertCdkOrder = typeof cdkOrders.$inferInsert;

/**
 * Individual CDK tokens — one per ChatGPT Plus activation slot.
 */
export const cdkTokens = mysqlTable("cdkTokens", {
  id: int("id").autoincrement().primaryKey(),
  cdkOrderId: int("cdkOrderId").notNull(),
  token: varchar("token", { length: 100 }).notNull().unique(),
  status: mysqlEnum("status", ["unused", "assigned", "used", "failed"]).default("unused").notNull(),
  assignedToOrderId: int("assignedToOrderId"),
  autosubResponse: text("autosubResponse"),
  usedAt: timestamp("usedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CdkToken = typeof cdkTokens.$inferSelect;
export type InsertCdkToken = typeof cdkTokens.$inferInsert;

/**
 * Order reviews — user leaves a rating + comment after order is completed.
 */
export const orderReviews = mysqlTable("orderReviews", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull().unique(), // one review per order
  userId: int("userId").notNull(),
  productId: int("productId").notNull(),
  rating: int("rating").notNull(), // 1-5
  comment: text("comment"),
  isVisible: int("isVisible").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OrderReview = typeof orderReviews.$inferSelect;
export type InsertOrderReview = typeof orderReviews.$inferInsert;
