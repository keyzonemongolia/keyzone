import { eq, desc, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { migrate } from "drizzle-orm/mysql2/migrator";
import { InsertUser, users, products, cartItems, orders, testimonials, notifications, cdkOrders, cdkTokens, orderReviews } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function runMigrations(migrationsFolder: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot run migrations: database not available");
    return;
  }
  console.log("[Database] Running migrations from:", migrationsFolder);
  await migrate(db, { migrationsFolder });
  console.log("[Database] Migrations completed successfully");
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod", "passwordHash"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Product queries
export async function getProducts() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(products).orderBy(desc(products.featured), desc(products.createdAt));
}

export async function updateProductImage(productId: number, imageUrl: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(products).set({ imageUrl }).where(eq(products.id, productId));
}

export async function updateProductDetails(productId: number, data: {
  name?: string;
  shortDescription?: string;
  priceMnt?: number;
  originalPriceMnt?: number | null;
  status?: string;
  featured?: number;
  sortOrder?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(products).set(data as any).where(eq(products.id, productId));
}

export async function updateProductStatus(productId: number, status: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(products).set({ status } as any).where(eq(products.id, productId));
}

export async function getProductBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Cart queries
export async function getCartItems(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(cartItems).where(eq(cartItems.userId, userId));
}

export async function addToCart(userId: number, productId: number, quantity: number = 1) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(cartItems).where(eq(cartItems.userId, userId)).limit(100);
  const item = existing.find(c => c.productId === productId);
  if (item) {
    return db.update(cartItems).set({ quantity: item.quantity + quantity }).where(eq(cartItems.id, item.id));
  }
  return db.insert(cartItems).values({ userId, productId, quantity });
}

export async function removeFromCart(cartItemId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(cartItems).where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)));
}

export async function updateCartItemQuantity(cartItemId: number, quantity: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(cartItems).set({ quantity }).where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)));
}

export async function clearCart(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(cartItems).where(eq(cartItems.userId, userId));
}

// Order queries
export async function createOrder(orderData: {
  referenceCode: string;
  userId: number;
  productId: number;
  quantity: number;
  totalPrice: number;
  customerEmail?: string;
  customerName?: string;
  customerPhone?: string;
  accountEmail?: string;
  notes?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(orders).values(orderData);
}

export async function getOrderByReference(referenceCode: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.referenceCode, referenceCode)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getOrderById(orderId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserOrders(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
}

export async function getAllOrders() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).orderBy(desc(orders.createdAt));
}

export async function updateOrderStatus(orderId: number, status: string, extras?: {
  adminNotes?: string;
  paidAt?: Date;
  paymentVerifiedAt?: Date;
  formSubmittedAt?: Date;
  activatedAt?: Date;
  expiresAt?: Date;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const updateData: Record<string, any> = { status: status as any };
  if (extras?.adminNotes) updateData.adminNotes = extras.adminNotes;
  if (extras?.paidAt) updateData.paidAt = extras.paidAt;
  if (extras?.paymentVerifiedAt) updateData.paymentVerifiedAt = extras.paymentVerifiedAt;
  if (extras?.formSubmittedAt) updateData.formSubmittedAt = extras.formSubmittedAt;
  if (extras?.activatedAt) updateData.activatedAt = extras.activatedAt;
  if (extras?.expiresAt) updateData.expiresAt = extras.expiresAt;
  return db.update(orders).set(updateData).where(eq(orders.id, orderId));
}

export async function submitSessionJson(orderId: number, sessionJson: string, accountEmail: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(orders).set({ sessionJson, accountEmail }).where(eq(orders.id, orderId));
}

// Testimonial queries
export async function getTestimonials() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(testimonials).where(eq(testimonials.isVisible, 1)).orderBy(desc(testimonials.createdAt));
}

export async function createTestimonial(data: {
  customerName: string;
  content: string;
  rating?: number;
  productName?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(testimonials).values(data);
}

export async function deleteOrder(orderId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(orders).where(eq(orders.id, orderId));
}

// User queries for admin
export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(desc(users.createdAt));
}

// Notification queries
export async function createNotification(data: {
  userId: number;
  title: string;
  message: string;
  type: "order_confirmed" | "order_rejected" | "order_activated" | "order_need_correction" | "order_processing" | "general";
  orderId?: number;
  referenceCode?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(notifications).values(data);
}

export async function getUserNotifications(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(50);
}

export async function getUnreadNotificationCount(userId: number) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select().from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, 0)));
  return result.length;
}

export async function markNotificationRead(notificationId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(notifications)
    .set({ isRead: 1 })
    .where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)));
}

export async function markAllNotificationsRead(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(notifications)
    .set({ isRead: 1 })
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, 0)));
}

// ─── CDK Order helpers ───────────────────────────────────────────────────────

export async function createCdkOrder(data: {
  kinguinOrderId: string;
  productId: number;
  notes?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(cdkOrders).values({
    kinguinOrderId: data.kinguinOrderId,
    productId: data.productId,
    notes: data.notes ?? null,
    totalTokens: 0,
    usedTokens: 0,
  });
  return result;
}

export async function addCdkTokens(cdkOrderId: number, tokens: string[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Use raw SQL via db.$client.promise() to avoid Drizzle ORM 'default' parameter issue
  const rawClient = (db as any).$client?.promise?.() ?? (db as any).$client;
  if (rawClient?.execute) {
    for (const token of tokens) {
      try {
        await rawClient.execute(
          "INSERT INTO cdkTokens (cdkOrderId, token) VALUES (?, ?)",
          [cdkOrderId, token.trim()]
        );
      } catch (e: any) {
        if (e?.code === 'ER_DUP_ENTRY' || e?.message?.includes('Duplicate')) continue;
        throw e;
      }
    }
    // Update total count via raw SQL
    const [rows] = await rawClient.execute(
      "SELECT COUNT(*) as cnt FROM cdkTokens WHERE cdkOrderId = ?",
      [cdkOrderId]
    );
    const cnt = (rows as any[])[0]?.cnt ?? 0;
    await rawClient.execute(
      "UPDATE cdkOrders SET totalTokens = ? WHERE id = ?",
      [cnt, cdkOrderId]
    );
  } else {
    // Fallback: Drizzle ORM
    const rows = tokens.map(token => ({ cdkOrderId, token: token.trim() }));
    for (const row of rows) {
      try {
        await db.insert(cdkTokens).values(row);
      } catch (e: any) {
        if (e?.code === 'ER_DUP_ENTRY' || e?.message?.includes('Duplicate')) continue;
        throw e;
      }
    }
    const all = await db.select().from(cdkTokens).where(eq(cdkTokens.cdkOrderId, cdkOrderId));
    await db.update(cdkOrders).set({ totalTokens: all.length }).where(eq(cdkOrders.id, cdkOrderId));
  }
}

export async function getCdkOrders() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(cdkOrders).orderBy(desc(cdkOrders.createdAt));
}

export async function getCdkOrderById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(cdkOrders).where(eq(cdkOrders.id, id)).limit(1);
  return result[0];
}

export async function deleteCdkOrder(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Delete tokens first (FK constraint), then the order
  await db.delete(cdkTokens).where(eq(cdkTokens.cdkOrderId, id));
  await db.delete(cdkOrders).where(eq(cdkOrders.id, id));
}

export async function getCdkTokensByOrder(cdkOrderId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(cdkTokens).where(eq(cdkTokens.cdkOrderId, cdkOrderId)).orderBy(cdkTokens.createdAt);
}

/**
 * FIFO queue: always pick the token from the OLDEST CDK order first.
 * Within the same order, pick the oldest token (createdAt ASC).
 * This ensures tokens are consumed order-by-order, not randomly.
 */
export async function getAvailableCdkToken() {
  const db = await getDb();
  if (!db) return undefined;
  // JOIN with cdkOrders to get the Kinguin ORDER ID for the notes field in autosubai.com
  const result = await db
    .select({
      id: cdkTokens.id,
      token: cdkTokens.token,
      status: cdkTokens.status,
      cdkOrderId: cdkTokens.cdkOrderId,
      assignedToOrderId: cdkTokens.assignedToOrderId,
      usedAt: cdkTokens.usedAt,
      createdAt: cdkTokens.createdAt,
      kinguinOrderId: cdkOrders.kinguinOrderId,  // Kinguin ORDER ID for autosubai notes
    })
    .from(cdkTokens)
    .innerJoin(cdkOrders, eq(cdkTokens.cdkOrderId, cdkOrders.id))
    .where(eq(cdkTokens.status, "unused"))
    .orderBy(cdkTokens.cdkOrderId, cdkTokens.createdAt)  // oldest order first (FIFO)
    .limit(1);
  return result[0];
}

/** Efficient SQL COUNT of unused tokens across all CDK orders */
export async function countAvailableCdkTokens(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({
    count: sql<number>`COUNT(*)`,
  }).from(cdkTokens).where(eq(cdkTokens.status, "unused"));
  return Number(result[0]?.count ?? 0);
}

/** Pool summary: total unused, assigned, used, failed across all orders */
export async function getCdkPoolSummary() {
  const db = await getDb();
  if (!db) return { unused: 0, assigned: 0, used: 0, failed: 0, total: 0 };
  const rows = await db.select({
    status: cdkTokens.status,
    count: sql<number>`COUNT(*)`,
  }).from(cdkTokens).groupBy(cdkTokens.status);
  const summary = { unused: 0, assigned: 0, used: 0, failed: 0, total: 0 };
  for (const row of rows) {
    const n = Number(row.count);
    summary.total += n;
    if (row.status === "unused") summary.unused = n;
    else if (row.status === "assigned") summary.assigned = n;
    else if (row.status === "used") summary.used = n;
    else if (row.status === "failed") summary.failed = n;
  }
  return summary;
}

/** After using a token, check if its parent CDK order is now fully exhausted */
export async function checkAndMarkCdkOrderExhausted(cdkOrderId: number) {
  const db = await getDb();
  if (!db) return false;
  const remaining = await db.select({ count: sql<number>`COUNT(*)` })
    .from(cdkTokens)
    .where(and(eq(cdkTokens.cdkOrderId, cdkOrderId), eq(cdkTokens.status, "unused")));
  const unusedCount = Number(remaining[0]?.count ?? 0);
  if (unusedCount === 0) {
    // Mark the CDK order as exhausted
    await db.update(cdkOrders)
      .set({ notes: sql`CONCAT(COALESCE(notes,''), ' [EXHAUSTED]')` })
      .where(eq(cdkOrders.id, cdkOrderId));
    return true; // was exhausted
  }
  return false;
}

export async function assignCdkToken(tokenId: number, orderId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(cdkTokens)
    .set({ status: "assigned", assignedToOrderId: orderId })
    .where(eq(cdkTokens.id, tokenId));
}

export async function markCdkTokenUsed(tokenId: number, autosubResponse: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(cdkTokens)
    .set({ status: "used", usedAt: new Date(), autosubResponse })
    .where(eq(cdkTokens.id, tokenId));
  // Increment usedTokens on the parent order
  const token = await db.select().from(cdkTokens).where(eq(cdkTokens.id, tokenId)).limit(1);
  if (token[0]) {
    await db.update(cdkOrders)
      .set({ usedTokens: sql`usedTokens + 1` })
      .where(eq(cdkOrders.id, token[0].cdkOrderId));
  }
}

export async function markCdkTokenFailed(tokenId: number, autosubResponse: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(cdkTokens)
    .set({ status: "failed", autosubResponse })
    .where(eq(cdkTokens.id, tokenId));
}

export async function getAllCdkTokens() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(cdkTokens).orderBy(desc(cdkTokens.createdAt));
}

/**
 * Full audit trail: each token with the user who used it, their order reference, and dates.
 * Used in CdkManager admin UI to show "who used which token".
 */
export async function getCdkTokensWithUserInfo(cdkOrderId: number) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db
    .select({
      // token fields
      id: cdkTokens.id,
      token: cdkTokens.token,
      status: cdkTokens.status,
      usedAt: cdkTokens.usedAt,
      createdAt: cdkTokens.createdAt,
      assignedToOrderId: cdkTokens.assignedToOrderId,
      autosubResponse: cdkTokens.autosubResponse,
      // order fields (nullable — token may not be assigned yet)
      orderRef: orders.referenceCode,
      orderStatus: orders.status,
      orderCreatedAt: orders.createdAt,
      // user fields (nullable)
      userName: users.name,
      userEmail: users.email,
    })
    .from(cdkTokens)
    .leftJoin(orders, eq(cdkTokens.assignedToOrderId, orders.id))
    .leftJoin(users, eq(orders.userId, users.id))
    .where(eq(cdkTokens.cdkOrderId, cdkOrderId))
    .orderBy(cdkTokens.createdAt);
  return rows;
}

// ─── Order Reviews ────────────────────────────────────────────────────────────

export async function createReview(data: {
  orderId: number;
  userId: number;
  productId: number;
  rating: number;
  comment?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(orderReviews).values({
    orderId: data.orderId,
    userId: data.userId,
    productId: data.productId,
    rating: data.rating,
    comment: data.comment ?? null,
  });
}

export async function getReviewByOrder(orderId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(orderReviews).where(eq(orderReviews.orderId, orderId));
  return rows[0] ?? null;
}

export async function getReviewsByProduct(productId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orderReviews)
    .where(and(eq(orderReviews.productId, productId), eq(orderReviews.isVisible, 1)))
    .orderBy(desc(orderReviews.createdAt));
}

export async function getProductRatingSummary(productId: number) {
  const db = await getDb();
  if (!db) return { avg: 0, count: 0 };
  const rows = await db.select({
    avg: sql<number>`AVG(${orderReviews.rating})`,
    count: sql<number>`COUNT(*)`,
  }).from(orderReviews)
    .where(and(eq(orderReviews.productId, productId), eq(orderReviews.isVisible, 1)));
  return { avg: Number(rows[0]?.avg ?? 0), count: Number(rows[0]?.count ?? 0) };
}
