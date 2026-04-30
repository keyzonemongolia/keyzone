import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

function createAuthContext(role: "user" | "admin" = "user"): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

describe("Products Router", () => {
  it("lists all products", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const products = await caller.products.list();
    expect(Array.isArray(products)).toBe(true);
    if (products.length > 0) {
      expect(products[0]).toHaveProperty("id");
      expect(products[0]).toHaveProperty("name");
      expect(products[0]).toHaveProperty("priceMnt");
      expect(products[0]).toHaveProperty("status");
      expect(products[0]).toHaveProperty("category");
    }
  });

  it("gets product by slug", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const products = await caller.products.list();
    if (products.length > 0) {
      const product = await caller.products.getBySlug({ slug: products[0].slug });
      expect(product).toBeDefined();
      expect(product?.slug).toBe(products[0].slug);
    }
  });

  it("gets product by id", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const products = await caller.products.list();
    if (products.length > 0) {
      const product = await caller.products.getById({ id: products[0].id });
      expect(product).toBeDefined();
      expect(product?.id).toBe(products[0].id);
    }
  });

  it("throws NOT_FOUND for invalid slug", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    try {
      await caller.products.getBySlug({ slug: "nonexistent-product-xyz" });
      expect.fail("Should have thrown");
    } catch (err: any) {
      expect(err.code).toBe("NOT_FOUND");
    }
  });
});

describe("Cart Router", () => {
  it("gets cart items for authenticated user", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const cartItems = await caller.cart.list();
    expect(Array.isArray(cartItems)).toBe(true);
  });
});

describe("Orders Router", () => {
  it("creates an order", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const products = await caller.products.list();
    if (products.length > 0) {
      const order = await caller.orders.create({
        productId: products[0].id,
        quantity: 1,
        customerName: "Test Customer",
        customerEmail: "customer@test.com",
        notes: "Test order",
      });
      expect(order).toHaveProperty("referenceCode");
      expect(order).toHaveProperty("success");
      expect(order.success).toBe(true);
      expect(order.referenceCode).toMatch(/^KZ-/);
    }
  });

  it("gets user orders", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const orders = await caller.orders.getUserOrders();
    expect(Array.isArray(orders)).toBe(true);
  });

  it("throws NOT_FOUND for invalid reference", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    try {
      await caller.orders.getByReference({ referenceCode: "INVALID-REF-999" });
      expect.fail("Should have thrown");
    } catch (err: any) {
      expect(err.code).toBe("NOT_FOUND");
    }
  });

  it("submits payment for a pending order", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const products = await caller.products.list();
    if (products.length > 0) {
      const order = await caller.orders.create({
        productId: products[0].id,
        quantity: 1,
        customerName: "Payment Tester",
        customerEmail: "pay@test.com",
      });
      const result = await caller.orders.submitPayment({ referenceCode: order.referenceCode });
      expect(result.success).toBe(true);

      // Verify status changed to payment_verifying
      const updated = await caller.orders.getByReference({ referenceCode: order.referenceCode });
      expect(updated.status).toBe("payment_verifying");
    }
  });
});

describe("Admin Router", () => {
  it("getStats requires admin role", async () => {
    const caller = appRouter.createCaller(createAuthContext("user"));
    try {
      await caller.admin.getStats();
      expect.fail("Should have thrown FORBIDDEN");
    } catch (err: any) {
      expect(err.code).toBe("FORBIDDEN");
    }
  });

  it("getStats works for admin", async () => {
    const caller = appRouter.createCaller(createAuthContext("admin"));
    const result = await caller.admin.getStats();
    expect(result).toHaveProperty("totalOrders");
    expect(result).toHaveProperty("pendingOrders");
    expect(result).toHaveProperty("verifiedOrders");
    expect(result).toHaveProperty("completedOrders");
    expect(result).toHaveProperty("processingOrders");
    expect(result).toHaveProperty("totalRevenue");
  });

  it("getAllOrders requires admin role", async () => {
    const caller = appRouter.createCaller(createAuthContext("user"));
    try {
      await caller.orders.getAllOrders();
      expect.fail("Should have thrown FORBIDDEN");
    } catch (err: any) {
      expect(err.code).toBe("FORBIDDEN");
    }
  });

  it("getAllOrders works for admin", async () => {
    const caller = appRouter.createCaller(createAuthContext("admin"));
    const result = await caller.orders.getAllOrders();
    expect(Array.isArray(result)).toBe(true);
  });

  it("verifyPayment requires admin role", async () => {
    const caller = appRouter.createCaller(createAuthContext("user"));
    try {
      await caller.orders.verifyPayment({ orderId: 1, approved: true });
      expect.fail("Should have thrown FORBIDDEN");
    } catch (err: any) {
      expect(err.code).toBe("FORBIDDEN");
    }
  });

  it("reviewForm requires admin role", async () => {
    const caller = appRouter.createCaller(createAuthContext("user"));
    try {
      await caller.orders.reviewForm({ orderId: 1, action: "approve" });
      expect.fail("Should have thrown FORBIDDEN");
    } catch (err: any) {
      expect(err.code).toBe("FORBIDDEN");
    }
  });
});

describe("Auth Router", () => {
  it("returns null for unauthenticated user", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });

  it("returns user for authenticated user", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const user = await caller.auth.me();
    expect(user).toBeDefined();
    expect(user?.id).toBe(1);
    expect(user?.email).toBe("test@example.com");
  });

  it("logs out user", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
  });
});

describe("Testimonials Router", () => {
  it("lists testimonials", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.testimonials.list();
    expect(Array.isArray(result)).toBe(true);
  });
});
