import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import crypto from "crypto";
import * as db from "./db";
import { notifyOwner } from "./_core/notification";
import { TRPCError } from "@trpc/server";

function generateOrderReference(): string {
  const bytes = crypto.randomBytes(4);
  const num = (bytes.readUInt32BE(0) % 900000) + 100000;
  return `KZ-${num}`;
}

const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin only" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  products: router({
    list: publicProcedure.query(async () => {
      return db.getProducts();
    }),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const product = await db.getProductBySlug(input.slug);
        if (!product) throw new TRPCError({ code: "NOT_FOUND", message: "Product not found" });
        return product;
      }),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const product = await db.getProductById(input.id);
        if (!product) throw new TRPCError({ code: "NOT_FOUND", message: "Product not found" });
        return product;
      }),
  }),

  cart: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const items = await db.getCartItems(ctx.user.id);
      const itemsWithProducts = await Promise.all(
        items.map(async (item) => {
          const product = await db.getProductById(item.productId);
          return { ...item, product };
        })
      );
      return itemsWithProducts;
    }),
    add: protectedProcedure
      .input(z.object({ productId: z.number(), quantity: z.number().default(1) }))
      .mutation(async ({ input, ctx }) => {
        await db.addToCart(ctx.user.id, input.productId, input.quantity);
        return { success: true };
      }),
    remove: protectedProcedure
      .input(z.object({ cartItemId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await db.removeFromCart(input.cartItemId, ctx.user.id);
        return { success: true };
      }),
    updateQuantity: protectedProcedure
      .input(z.object({ cartItemId: z.number(), quantity: z.number().min(1) }))
      .mutation(async ({ input, ctx }) => {
        await db.updateCartItemQuantity(input.cartItemId, input.quantity, ctx.user.id);
        return { success: true };
      }),
    clear: protectedProcedure.mutation(async ({ ctx }) => {
      await db.clearCart(ctx.user.id);
      return { success: true };
    }),
  }),

  orders: router({
    create: protectedProcedure
      .input(z.object({
        productId: z.number(),
        quantity: z.number().default(1),
        customerEmail: z.string().email(),
        customerName: z.string(),
        customerPhone: z.string().optional(),
        accountEmail: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const product = await db.getProductById(input.productId);
        if (!product) throw new TRPCError({ code: "NOT_FOUND", message: "Product not found" });

        const totalPrice = product.priceMnt * input.quantity;
        const referenceCode = generateOrderReference();

        await db.createOrder({
          referenceCode,
          userId: ctx.user.id,
          productId: input.productId,
          quantity: input.quantity,
          totalPrice,
          customerEmail: input.customerEmail,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          accountEmail: input.accountEmail,
          notes: input.notes,
        });

        await db.clearCart(ctx.user.id);

        try {
          await notifyOwner({
            title: `🛒 Шинэ захиалга: ${referenceCode}`,
            content: `Хэрэглэгч: ${input.customerName}\nИмэйл: ${input.customerEmail}\nБүтээгдэхүүн: ${product.name}\nТоо: ${input.quantity}\nНийт: ${(totalPrice).toLocaleString()}₮`,
          });
        } catch (err) {
          console.error("Failed to send owner notification:", err);
        }

        return { referenceCode, success: true };
      }),

    // User submits payment - changes status to payment_verifying
    submitPayment: protectedProcedure
      .input(z.object({ referenceCode: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const order = await db.getOrderByReference(input.referenceCode);
        if (!order) throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
        if (order.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN", message: "Энэ захиалга таных биш байна" });
        if (order.status !== "pending") throw new TRPCError({ code: "BAD_REQUEST", message: "Төлбөр илгээх боломжгүй статустай захиалга" });
        await db.updateOrderStatus(order.id, "payment_verifying", { paidAt: new Date() });

        try {
          await notifyOwner({
            title: `💳 Төлбөр илгээсэн: ${input.referenceCode}`,
            content: `Захиалга ${input.referenceCode} төлбөр төлсөн гэж мэдэгдлээ. Шалгана уу.`,
          });
        } catch (err) {
          console.error("Failed to send payment notification:", err);
        }

        return { success: true };
      }),

    // User submits session JSON - changes status to form_submitted
    submitSession: protectedProcedure
      .input(z.object({
        referenceCode: z.string(),
        sessionJson: z.string(),
        accountEmail: z.string().email(),
      }))
      .mutation(async ({ input, ctx }) => {
        const order = await db.getOrderByReference(input.referenceCode);
        if (!order) throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
        if (order.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN", message: "Энэ захиалга таных биш байна" });
        
        // Only allow form submission if payment is verified
        if (order.status !== "payment_verified" && order.status !== "form_pending" && order.status !== "need_correction") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Төлбөр баталгаажаагүй байна" });
        }

        await db.submitSessionJson(order.id, input.sessionJson, input.accountEmail);
        await db.updateOrderStatus(order.id, "form_submitted", { formSubmittedAt: new Date() });

        // ─── AUTO-ACTIVATION: immediately try CDK activation ───────────────────
        // Check if there are available CDK tokens for ChatGPT Plus
        const availableToken = await db.getAvailableCdkToken();

        if (availableToken) {
          // We have a token — auto-activate without waiting for admin
          try {
            const { submitToAutosub, translateAutosubError } = await import("./autosubai");
            // Validate JSON is parseable (accept any valid JSON object — no specific field required)
            let parsedJson: any;
            try { parsedJson = JSON.parse(input.sessionJson); } catch { parsedJson = null; }
            const isValidSessionJson = parsedJson && typeof parsedJson === "object" && !Array.isArray(parsedJson);
            if (isValidSessionJson) {
              // Assign token and start processing
              await db.assignCdkToken(availableToken.id, order.id);
              await db.updateOrderStatus(order.id, "processing", {});

              // Notify user activation started
              try {
                await db.createNotification({
                  userId: order.userId,
                  title: "Идэвхжүүлэлт эхллээ 🔄",
                  message: `Таны ${order.referenceCode} захиалгыг идэвхжүүлж байна. 5-15 минутад дуусна.`,
                  type: "order_processing",
                  orderId: order.id,
                  referenceCode: order.referenceCode,
                });
              } catch {}

              // notes field is not needed - leave empty
              const result = await submitToAutosub(availableToken.token, input.sessionJson, "");

              if (result.success) {
                await db.markCdkTokenUsed(availableToken.id, (result.cleanText ?? result.rawHtml).substring(0, 500));
                const months = order.quantity || 1;
                const expiresAt = new Date();
                expiresAt.setMonth(expiresAt.getMonth() + months);
                await db.updateOrderStatus(order.id, "completed", { activatedAt: new Date(), expiresAt });

                // Notify user success
                try {
                  await db.createNotification({
                    userId: order.userId,
                    title: "ChatGPT Plus идэвхжлээ 🎉",
                    message: `Таны ${order.referenceCode} захиалга амжилттай идэвхжлээ! Дуусах огноо: ${expiresAt.toLocaleDateString("mn-MN")}.`,
                    type: "order_activated",
                    orderId: order.id,
                    referenceCode: order.referenceCode,
                  });
                } catch {}

                // Check token pool levels
                const cdkOrderExhausted = await db.checkAndMarkCdkOrderExhausted(availableToken.cdkOrderId);
                const remaining = await db.countAvailableCdkTokens();
                const pool = await db.getCdkPoolSummary();
                if (cdkOrderExhausted) {
                  const exhaustedOrder = await db.getCdkOrderById(availableToken.cdkOrderId);
                  try { await notifyOwner({ title: `🔴 CDK Order дууссан: ${exhaustedOrder?.kinguinOrderId}`, content: `Order бүх токен ашиглагдлаа. Pool: ${remaining} үлдсэн.` }); } catch {}
                }
                if (remaining === 0) {
                  try { await notifyOwner({ title: `🚨 CDK токен бүрэн дууссан!`, content: `Ашиглах токен байхгүй! Шинэ Kinguin order авна уу.` }); } catch {}
                } else if (remaining <= 5) {
                  try { await notifyOwner({ title: `⚠️ CDK токен бага: ${remaining} үлдсэн`, content: `Шинэ CDK order нэмнэ үү.` }); } catch {}
                }

                return { success: true, activated: true, expiresAt };
              } else {
                // Activation failed — mark token failed, revert to form_submitted for admin retry
                await db.markCdkTokenFailed(availableToken.id, (result.cleanText ?? result.errorMessage ?? result.rawHtml).substring(0, 500));
                await db.updateOrderStatus(order.id, "form_submitted", {});
                try {
                  const mnError = translateAutosubError(result.errorMessage ?? result.cleanText ?? "");
                  await notifyOwner({
                    title: `❌ Авто идэвхжүүлэлт амжилтгүй: ${order.referenceCode}`,
                    content: `Токен ${availableToken.token} амжилтгүй болсон. Админ дахин оролдоно уу.\n\nАлдаа: ${mnError}`,
                  });
                } catch {}
                const mnError2 = translateAutosubError(result.errorMessage ?? result.cleanText ?? "");
                return { success: true, activated: false, activationError: mnError2 };
              }
            }
          } catch (err) {
            console.error("Auto-activation error:", err);
            // Don't throw — form was saved, admin can manually activate
          }
        } else {
          // No CDK token available — notify owner to add more
          try {
            await notifyOwner({
              title: `🔑 Session илээсэн: ${input.referenceCode}`,
              content: `Захиалга ${input.referenceCode}-д session token илээгдлээ.\n\n⚠️ Ашиглах CDK токен байхгүй тул автомат идэвхжүүлэлт хийгдэгдээгүй. Админ панелаас гарын идэвхжүүлэнэ үү.`,
            });
          } catch (err) {
            console.error("Failed to send session notification:", err);
          }
        }

        return { success: true, activated: false };
      }),

    getByReference: protectedProcedure
      .input(z.object({ referenceCode: z.string() }))
      .query(async ({ input, ctx }) => {
        const order = await db.getOrderByReference(input.referenceCode);
        if (!order) throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
        if (order.userId !== ctx.user.id && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Энэ захиалга таных биш байна" });
        }
        const product = await db.getProductById(order.productId);
        return { ...order, product };
      }),

    getUserOrders: protectedProcedure.query(async ({ ctx }) => {
      const userOrders = await db.getUserOrders(ctx.user.id);
      const ordersWithProducts = await Promise.all(
        userOrders.map(async (order) => {
          const product = await db.getProductById(order.productId);
          return { ...order, product };
        })
      );
      return ordersWithProducts;
    }),

    // Admin procedures
    getAllOrders: adminProcedure.query(async () => {
      const allOrders = await db.getAllOrders();
      const ordersWithProducts = await Promise.all(
        allOrders.map(async (order) => {
          const product = await db.getProductById(order.productId);
          return { ...order, product };
        })
      );
      return ordersWithProducts;
    }),

    // Admin: verify payment
    verifyPayment: adminProcedure
      .input(z.object({
        orderId: z.number(),
        approved: z.boolean(),
        adminNotes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const extras: Record<string, unknown> = { paymentVerifiedAt: new Date() };
        if (input.adminNotes) extras.adminNotes = input.adminNotes;
        const order = await db.getOrderById(input.orderId);
        if (input.approved) {
          await db.updateOrderStatus(input.orderId, "payment_verified", extras);
          if (order) {
            await db.createNotification({
              userId: order.userId,
              title: "Төлбөр баталгаажлаа ✅",
              message: `Таны ${order.referenceCode} захиалгын төлбөр баталгаажлаа. Одоо идэвхжүүлэх маягтаа бөглөнө үү.`,
              type: "order_confirmed",
              orderId: order.id,
              referenceCode: order.referenceCode,
            });
          }
        } else {
          await db.updateOrderStatus(input.orderId, "rejected", extras);
          if (order) {
            await db.createNotification({
              userId: order.userId,
              title: "Захиалга татгалзагдлаа ❌",
              message: `Таны ${order.referenceCode} захиалга татгалзагдлаа.${input.adminNotes ? ` Шалтгаан: ${input.adminNotes}` : ""} Асуулт байвал биднтэй холбогдоно уу.`,
              type: "order_rejected",
              orderId: order.id,
              referenceCode: order.referenceCode,
            });
          }
        }
        return { success: true };
      }),

    // Admin: review form submission
    reviewForm: adminProcedure
      .input(z.object({
        orderId: z.number(),
        action: z.enum(["approve", "reject", "need_correction", "processing", "completed"]),
        adminNotes: z.string().optional(),
        expiresAt: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const extras: Record<string, unknown> = {};
        if (input.adminNotes) extras.adminNotes = input.adminNotes;
        if (input.expiresAt) extras.expiresAt = new Date(input.expiresAt);
        const order = await db.getOrderById(input.orderId);

        switch (input.action) {
          case "approve":
            await db.updateOrderStatus(input.orderId, "processing", extras);
            if (order) await db.createNotification({ userId: order.userId, title: "Маягт хүлээн авлаа 🔄", message: `Таны ${order.referenceCode} захиалгын маягт хүлээн авагдлаа. Идэвхжүүлэлт эхэллээ.`, type: "order_processing", orderId: order.id, referenceCode: order.referenceCode });
            break;
          case "reject":
            await db.updateOrderStatus(input.orderId, "rejected", extras);
            if (order) await db.createNotification({ userId: order.userId, title: "Захиалга татгалзагдлаа ❌", message: `Таны ${order.referenceCode} захиалга татгалзагдлаа.${input.adminNotes ? ` Шалтгаан: ${input.adminNotes}` : ""} Асуулт байвал биднтэй холбогдоно уу.`, type: "order_rejected", orderId: order.id, referenceCode: order.referenceCode });
            break;
          case "need_correction":
            await db.updateOrderStatus(input.orderId, "need_correction", extras);
            if (order) await db.createNotification({ userId: order.userId, title: "Засвар шаардлагатай ⚠️", message: `Таны ${order.referenceCode} захиалгын маягтад засвар хийх шаардлагатай.${input.adminNotes ? ` Тайлбар: ${input.adminNotes}` : ""} Маягтаа дахин бөглөнө үү.`, type: "order_need_correction", orderId: order.id, referenceCode: order.referenceCode });
            break;
          case "processing":
            await db.updateOrderStatus(input.orderId, "processing", extras);
            if (order) await db.createNotification({ userId: order.userId, title: "Идэвхжүүлэлт эхэллээ 🔄", message: `Таны ${order.referenceCode} захиалгыг идэвхжүүлж байна. 5-15 минутад дуусна.`, type: "order_processing", orderId: order.id, referenceCode: order.referenceCode });
            break;
          case "completed":
            extras.activatedAt = new Date();
            await db.updateOrderStatus(input.orderId, "completed", extras);
            if (order) await db.createNotification({ userId: order.userId, title: "Захиалга амжилттай идэвхжлээ 🎉", message: `Таны ${order.referenceCode} захиалга амжилттай идэвхжлээ! ChatGPT аккаунтаа шалгана уу.`, type: "order_activated", orderId: order.id, referenceCode: order.referenceCode });
            break;
        }
        return { success: true };
      }),

    // Admin: update product image URL
    updateProductImage: adminProcedure
      .input(z.object({
        productId: z.number(),
        imageBase64: z.string(), // base64 encoded image
        mimeType: z.string().default("image/png"),
        fileName: z.string().default("product.png"),
      }))
      .mutation(async ({ input }) => {
        const { storagePut } = await import("./storage");
        const buffer = Buffer.from(input.imageBase64, "base64");
        const key = `products/${input.productId}-${input.fileName}`;
        const { url } = await storagePut(key, buffer, input.mimeType);
        await db.updateProductImage(input.productId, url);
        return { success: true, imageUrl: url };
      }),

    // Admin: update product details (name, price, description, status, featured)
    updateProductDetails: adminProcedure
      .input(z.object({
        productId: z.number(),
        name: z.string().optional(),
        shortDescription: z.string().optional(),
        priceMnt: z.number().optional(),
        originalPriceMnt: z.number().nullable().optional(),
        status: z.enum(["active", "inactive", "coming_soon"]).optional(),
        featured: z.number().optional(),
        sortOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { productId, ...data } = input;
        await db.updateProductDetails(productId, data);
        return { success: true };
      }),

    // Admin: deactivate/reactivate completed order by adjusting expiresAt
    toggleActivation: adminProcedure
      .input(z.object({
        orderId: z.number(),
        activate: z.boolean(),
        newExpiresAt: z.string().optional(), // ISO string, required when activating
      }))
      .mutation(async ({ input }) => {
        if (input.activate) {
          // Reactivate: set expiresAt to provided future date
          const expiresAt = input.newExpiresAt ? new Date(input.newExpiresAt) : (() => {
            const d = new Date(); d.setMonth(d.getMonth() + 1); return d;
          })();
          await db.updateOrderStatus(input.orderId, "completed", { expiresAt });
        } else {
          // Deactivate: set expiresAt to 1 second ago (expired)
          const pastDate = new Date(Date.now() - 1000);
          await db.updateOrderStatus(input.orderId, "completed", { expiresAt: pastDate });
        }
        return { success: true };
      }),

    // Admin: delete order
    deleteOrder: adminProcedure
      .input(z.object({ orderId: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteOrder(input.orderId);
        return { success: true };
      }),

    // Admin: general status update
    updateStatus: adminProcedure
      .input(z.object({
        orderId: z.number(),
        status: z.string(),
        adminNotes: z.string().optional(),
        expiresAt: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const extras: Record<string, unknown> = {};
        if (input.adminNotes) extras.adminNotes = input.adminNotes;
        if (input.status === "completed") extras.activatedAt = new Date();
        if (input.expiresAt) extras.expiresAt = new Date(input.expiresAt);
        await db.updateOrderStatus(input.orderId, input.status, extras);
        return { success: true };
      }),
  }),

  testimonials: router({
    list: publicProcedure.query(async () => {
      return db.getTestimonials();
    }),
    create: adminProcedure
      .input(z.object({
        customerName: z.string(),
        content: z.string(),
        rating: z.number().min(1).max(5).default(5),
        productName: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createTestimonial(input);
        return { success: true };
      }),
  }),

  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserNotifications(ctx.user.id);
    }),
    unreadCount: protectedProcedure.query(async ({ ctx }) => {
      const count = await db.getUnreadNotificationCount(ctx.user.id);
      return { count };
    }),
    markRead: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.markNotificationRead(input.notificationId, ctx.user.id);
        return { success: true };
      }),
    markAllRead: protectedProcedure.mutation(async ({ ctx }) => {
      await db.markAllNotificationsRead(ctx.user.id);
      return { success: true };
    }),
    // Admin: send custom notification to a specific user or all users
    sendCustom: adminProcedure
      .input(z.object({
        userId: z.number().optional(), // if omitted, send to all users
        title: z.string().min(1),
        message: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        if (input.userId) {
          await db.createNotification({
            userId: input.userId,
            title: input.title,
            message: input.message,
            type: "general",
          });
        } else {
          // Send to all users
          const allUsers = await db.getAllUsers();
          await Promise.all(
            allUsers.map(u =>
              db.createNotification({
                userId: u.id,
                title: input.title,
                message: input.message,
                type: "general",
              })
            )
          );
        }
        return { success: true };
      }),
  }),

  // ─── CDK Token Management (ChatGPT Plus only) ───────────────────────────────
  cdk: router({
    /**
     * Admin adds a Kinguin order with its token list.
     * Tokens can be newline- or comma-separated, e.g.:
     *   5D7F-P6BU-JBD3
     *   XXXX-YYYY-ZZZZ
     */
    addOrder: adminProcedure
      .input(z.object({
        kinguinOrderId: z.string().min(1),
        tokenList: z.string().min(1), // raw text: one token per line or comma-separated
        productId: z.number().optional(), // defaults to ChatGPT Plus product
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        // Find ChatGPT Plus product if productId not specified
        let productId = input.productId;
        if (!productId) {
          const prods = await db.getProducts();
          const chatgpt = prods.find(p => p.slug === "chatgpt-plus" || p.name.toLowerCase().includes("chatgpt"));
          if (!chatgpt) throw new TRPCError({ code: "NOT_FOUND", message: "ChatGPT Plus бүтээгдэхүүн олдсонгүй" });
          productId = chatgpt.id;
        }

        // Parse tokens: split by newline or comma, trim, remove empty
        const tokens = input.tokenList
          .split(/[\n,]+/)
          .map(t => t.trim())
          .filter(t => t.length > 0);

        if (tokens.length === 0) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Токен олдсонгүй" });
        }

        // Create CDK order
        const result = await db.createCdkOrder({
          kinguinOrderId: input.kinguinOrderId,
          productId,
          notes: input.notes ?? undefined,
        });
        const insertId = ((result as any)[0]?.insertId ?? (result as any).insertId) as number;

        // Insert all tokens
        await db.addCdkTokens(insertId, tokens);

        // Check available count and notify if low
        const available = await db.countAvailableCdkTokens();
        if (available < 5) {
          try {
            await notifyOwner({
              title: `⚠️ CDK токен бага байна: ${available} үлдсэн`,
              content: `Kinguin-ээс шинэ CDK order авах шаардлагатай байна. Одоо ${available} токен л үлдсэн байна.`,
            });
          } catch {}
        }

        return { success: true, cdkOrderId: insertId, tokenCount: tokens.length };
      }),

    /** List all CDK orders with usage stats */
    listOrders: adminProcedure.query(async () => {
      const orders = await db.getCdkOrders();
      // Attach available count per order
      const withStats = await Promise.all(
        orders.map(async (o) => {
          const tokens = await db.getCdkTokensByOrder(o.id);
          const unused = tokens.filter(t => t.status === "unused").length;
          const used = tokens.filter(t => t.status === "used").length;
          const failed = tokens.filter(t => t.status === "failed").length;
          return { ...o, unusedCount: unused, usedCount: used, failedCount: failed, totalCount: tokens.length };
        })
      );
      return withStats;
    }),

    /** List tokens for a specific CDK order */
    listTokens: adminProcedure
      .input(z.object({ cdkOrderId: z.number() }))
      .query(async ({ input }) => {
        return db.getCdkTokensByOrder(input.cdkOrderId);
      }),

    /** List tokens with full user/order audit trail for a specific CDK order */
    listTokensWithUsers: adminProcedure
      .input(z.object({ cdkOrderId: z.number() }))
      .query(async ({ input }) => {
        return db.getCdkTokensWithUserInfo(input.cdkOrderId);
      }),

    /** Available token count (for low-stock warning) */
    availableCount: adminProcedure.query(async () => {
      const count = await db.countAvailableCdkTokens();
      return { count };
    }),

    /** Full pool summary across all CDK orders */
    poolSummary: adminProcedure.query(async () => {
      return db.getCdkPoolSummary();
    }),

    /**
     * AUTO-ACTIVATE: Admin triggers this for a form_submitted ChatGPT Plus order.
     * 1. Pick next unused CDK token
     * 2. POST to autosubai.com/submit with token + user's sessionJson
     * 3. Parse response
     * 4. On success → order = completed, token = used, set expiresAt
     * 5. On failure → token = failed, return error (admin can retry)
     */
    autoActivate: adminProcedure
      .input(z.object({
        orderId: z.number(),
        // Optional: force a specific token (for retry with different token)
        forceTokenId: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { submitToAutosub, translateAutosubError } = await import("./autosubai");

        const order = await db.getOrderById(input.orderId);
        if (!order) throw new TRPCError({ code: "NOT_FOUND", message: "Захиалга олдсонгүй" });

        // Must have session JSON
        if (!order.sessionJson) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Хэрэглэгч маягт бөглөөгүй байна (sessionJson байхгүй)" });
        }

        // Validate JSON is parseable
        try {
          JSON.parse(order.sessionJson);
        } catch {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Session JSON буруу форматтай байна" });
        }

        // Pick token
        let token;
        if (input.forceTokenId) {
          const tokens = await db.getCdkTokensByOrder(0); // get all via getAllCdkTokens
          const allTokens = await db.getAllCdkTokens();
          token = allTokens.find(t => t.id === input.forceTokenId && t.status === "unused");
          if (!token) throw new TRPCError({ code: "BAD_REQUEST", message: "Сонгосон токен ашиглах боломжгүй" });
        } else {
          token = await db.getAvailableCdkToken();
        }

        if (!token) {
          throw new TRPCError({
            code: "PRECONDITION_FAILED",
            message: "Ашиглах боломжтой CDK токен байхгүй байна. Kinguin-ээс шинэ order авна уу.",
          });
        }

        // Pre-check: verify the Kinguin ORDER ID is still valid on autosubai.com
        const tokenWithOrder = token as typeof token & { kinguinOrderId?: string };
        if (tokenWithOrder.kinguinOrderId) {
          const { checkCdkToken } = await import("./autosubai");
          const checkResult = await checkCdkToken(tokenWithOrder.kinguinOrderId);
          console.log(`[CDK] Admin pre-check for order ${tokenWithOrder.kinguinOrderId}: ${checkResult.success ? 'valid' : 'invalid'}`);
        }

        // Mark as assigned
        await db.assignCdkToken(token.id, order.id);

        // Update order status to processing
        await db.updateOrderStatus(order.id, "processing", {});

        // Notify user that activation started
        try {
          await db.createNotification({
            userId: order.userId,
            title: "Идэвхжүүлэлт эхэллээ 🔄",
            message: `Таны ${order.referenceCode} захиалгыг идэвхжүүлж байна. 5-15 минутад дуусна.`,
            type: "order_processing",
            orderId: order.id,
            referenceCode: order.referenceCode,
          });
        } catch {}

        // Call autosubai.com — notes field not needed, leave empty
        const result = await submitToAutosub(token.token, order.sessionJson, "");

        if (result.success) {
          // Mark token as used
          await db.markCdkTokenUsed(token.id, (result.cleanText ?? result.rawHtml).substring(0, 500));

          // Calculate expiry based on order quantity (months)
          const months = order.quantity || 1;
          const expiresAt = new Date();
          expiresAt.setMonth(expiresAt.getMonth() + months);

          // Complete the order
          await db.updateOrderStatus(order.id, "completed", {
            activatedAt: new Date(),
            expiresAt,
          });

          // Notify user
          try {
            await db.createNotification({
              userId: order.userId,
              title: "ChatGPT Plus идэвхжлээ 🎉",
              message: `Таны ${order.referenceCode} захиалга амжилттай идэвхжлээ! ChatGPT аккаунтаа шалгана уу. Дуусах огноо: ${expiresAt.toLocaleDateString("mn-MN")}.`,
              type: "order_activated",
              orderId: order.id,
              referenceCode: order.referenceCode,
            });
          } catch {}

          // Check if the CDK order that provided this token is now exhausted
          const cdkOrderExhausted = await db.checkAndMarkCdkOrderExhausted(token.cdkOrderId);

          // Check remaining tokens across ALL orders and send tiered notifications
          const remaining = await db.countAvailableCdkTokens();
          const pool = await db.getCdkPoolSummary();

          // Always check if this specific CDK order (Kinguin batch) is now exhausted
          if (cdkOrderExhausted) {
            const exhaustedOrder = await db.getCdkOrderById(token.cdkOrderId);
            try {
              await notifyOwner({
                title: `🔴 CDK Order дууссан: ${exhaustedOrder?.kinguinOrderId ?? token.cdkOrderId}`,
                content: `Kinguin order "${exhaustedOrder?.kinguinOrderId ?? token.cdkOrderId}"-ийн бүх токен ашиглагдлаа.\n\nНийт pool: ${remaining} токен үлдсэн (нийт ${pool.total} токеноос ${pool.used} ашиглагдсан).\n\nШинэ Kinguin order авах шаардлагатай эсэхийг шалгана уу.`,
              });
            } catch {}
          }

          // ALWAYS check global pool level (independent of per-order exhaustion)
          if (remaining === 0) {
            // 🚨 Critical: entire pool is empty — fire regardless of cdkOrderExhausted
            try {
              await notifyOwner({
                title: `🚨 CDK токен бүрэн дууссан!`,
                content: `Одоо ашиглах боломжтой CDK токен байхгүй байна!\n\nНийт ${pool.used} токен ашиглагдсан, ${pool.failed} токен амжилтгүй болсон.\n\nШинэ Kinguin order нэн даруй авах шаардлагатай!`,
              });
            } catch {}
          } else if (remaining <= 5) {
            // ⚠️ Warning: pool is running low
            try {
              await notifyOwner({
                title: `⚠️ CDK токен бага байна: ${remaining} үлдсэн`,
                content: `Kinguin-ээс шинэ CDK order авах шаардлагатай.\n\nОдоо ${remaining} токен л ӟлдсэн (нийт ${pool.total} токеноос ${pool.used} ашиглагдсан).\n\nАдмин панелийн CDK Токен хэсгээс шинэ order нэмнэ үү.`,
              });
            } catch {}
          }

          return {
            success: true,
            message: "Амжилттай идэвхжлээ!",
            expiresAt,
            tokenUsed: token.token,
            remainingTokens: remaining,
            cdkOrderExhausted,
          };
        } else {
          // Mark token as failed
          await db.markCdkTokenFailed(token.id, (result.cleanText ?? result.errorMessage ?? result.rawHtml).substring(0, 500));

          // Revert order to form_submitted so admin can retry
          await db.updateOrderStatus(order.id, "form_submitted", {});

          const mnErr = translateAutosubError(result.errorMessage ?? result.cleanText ?? "");
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `${mnErr} (Токен: ${token.token})`,
          });
        }
      }),

    /**
     * Delete a CDK order and all its tokens.
     * Only unused/failed tokens can be deleted (orders with used tokens are blocked).
     */
    deleteOrder: adminProcedure
      .input(z.object({ cdkOrderId: z.number() }))
      .mutation(async ({ input }) => {
        // Safety check: don't delete if any tokens are in 'assigned' state (activation in progress)
        const tokens = await db.getCdkTokensByOrder(input.cdkOrderId);
        const hasAssigned = tokens.some(t => t.status === 'assigned');
        if (hasAssigned) {
          throw new TRPCError({
            code: 'PRECONDITION_FAILED',
            message: 'Идэвхжүүлэлт явагдаж байгаа токен байна. Дуусмагц устгана уу.',
          });
        }
        await db.deleteCdkOrder(input.cdkOrderId);
        return { success: true };
      }),
  }),

  reviews: router({
    /** Submit a review for a completed order */
    create: protectedProcedure
      .input(z.object({
        orderId: z.number(),
        rating: z.number().min(1).max(5),
        comment: z.string().max(500).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const order = await db.getOrderById(input.orderId);
        if (!order || order.userId !== ctx.user.id) throw new TRPCError({ code: "NOT_FOUND", message: "Захиалга олдсонгүй" });
        if (order.status !== "completed") throw new TRPCError({ code: "BAD_REQUEST", message: "Зөвхөн дууссан захиалгад үнэлгээ өгч болно" });
        // Check if already reviewed
        const existing = await db.getReviewByOrder(input.orderId);
        if (existing) throw new TRPCError({ code: "CONFLICT", message: "Та энэ захиалгад аль хэдийн үнэлгээ өгсөн байна" });
        await db.createReview({
          orderId: input.orderId,
          userId: ctx.user.id,
          productId: order.productId,
          rating: input.rating,
          comment: input.comment,
        });
        return { success: true };
      }),

    /** Get review for a specific order (by the order owner) */
    getByOrder: protectedProcedure
      .input(z.object({ orderId: z.number() }))
      .query(async ({ input, ctx }) => {
        return db.getReviewByOrder(input.orderId);
      }),

    /** Get public reviews for a product */
    getByProduct: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        return db.getReviewsByProduct(input.productId);
      }),

    /** Get rating summary for a product */
    getRatingSummary: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        return db.getProductRatingSummary(input.productId);
      }),
  }),

  admin: router({
    getUsers: adminProcedure.query(async () => {
      return db.getAllUsers();
    }),
    getStats: adminProcedure.query(async () => {
      const allOrders = await db.getAllOrders();
      const totalOrders = allOrders.length;
      const pendingOrders = allOrders.filter(o => o.status === "pending" || o.status === "payment_verifying").length;
      const verifiedOrders = allOrders.filter(o => o.status === "payment_verified" || o.status === "form_pending" || o.status === "form_submitted").length;
      const completedOrders = allOrders.filter(o => o.status === "completed").length;
      const processingOrders = allOrders.filter(o => o.status === "processing").length;
      const totalRevenue = allOrders
        .filter(o => ["payment_verifying", "payment_verified", "form_pending", "form_submitted", "processing", "completed"].includes(o.status))
        .reduce((sum, o) => sum + o.totalPrice, 0);
      return { totalOrders, pendingOrders, verifiedOrders, completedOrders, processingOrders, totalRevenue };
    }),
  }),
});

export type AppRouter = typeof appRouter;
