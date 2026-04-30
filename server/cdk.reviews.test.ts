import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// ─── Mock db module ────────────────────────────────────────────────────────────
vi.mock("./db", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./db")>();
  return {
    ...actual,
    // CDK mocks
    getAllCdkOrders: vi.fn().mockResolvedValue([]),
    getCdkOrders: vi.fn().mockResolvedValue([]),
    getCdkTokensByOrder: vi.fn().mockResolvedValue([]),
    getAllCdkTokens: vi.fn().mockResolvedValue([]),
    getAvailableCdkToken: vi.fn().mockResolvedValue(null),
    countAvailableCdkTokens: vi.fn().mockResolvedValue(10),
    createCdkOrder: vi.fn().mockResolvedValue([{ insertId: 42 }]),
    addCdkTokens: vi.fn().mockResolvedValue(undefined),
    assignCdkToken: vi.fn().mockResolvedValue(undefined),
    markCdkTokenUsed: vi.fn().mockResolvedValue(undefined),
    markCdkTokenFailed: vi.fn().mockResolvedValue(undefined),
    getProducts: vi.fn().mockResolvedValue([
      { id: 3, name: "ChatGPT Plus", slug: "chatgpt-plus", priceMnt: 10000, status: "active", featured: 0 }
    ]),
    // Reviews mocks
    getAllOrders: vi.fn().mockResolvedValue([]),
    getReviewByOrder: vi.fn().mockResolvedValue(null),
    getReviewsByProduct: vi.fn().mockResolvedValue([]),
    getProductRatingSummary: vi.fn().mockResolvedValue({ avg: 0, count: 0 }),
    createReview: vi.fn().mockResolvedValue(undefined),
    updateOrderStatus: vi.fn().mockResolvedValue(undefined),
    createNotification: vi.fn().mockResolvedValue(undefined),
  };
});

vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

// ─── Helpers ───────────────────────────────────────────────────────────────────
function makeAdminCtx(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "admin-open-id",
      email: "admin@test.com",
      name: "Admin",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function makeUserCtx(id = 2): TrpcContext {
  return {
    user: {
      id,
      openId: `user-open-id-${id}`,
      email: `user${id}@test.com`,
      name: `User ${id}`,
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function makePublicCtx(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

// ─── CDK Tests ─────────────────────────────────────────────────────────────────
describe("cdk.listOrders", () => {
  it("returns empty list when no CDK orders exist", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    const result = await caller.cdk.listOrders();
    expect(Array.isArray(result)).toBe(true);
    expect(result).toHaveLength(0);
  });

  it("throws FORBIDDEN for non-admin users", async () => {
    const caller = appRouter.createCaller(makeUserCtx());
    await expect(caller.cdk.listOrders()).rejects.toThrow();
  });

  it("throws UNAUTHORIZED for unauthenticated users", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    await expect(caller.cdk.listOrders()).rejects.toThrow();
  });
});

describe("cdk.addOrder", () => {
  it("admin can add a CDK order with tokens", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    const result = await caller.cdk.addOrder({
      kinguinOrderId: "KG-12345",
      tokenList: "5D7F-P6BU-JBD3\nXXXX-YYYY-ZZZZ\nAAAA-BBBB-CCCC",
      notes: "Test order",
    });
    expect(result.success).toBe(true);
    expect(result.tokenCount).toBe(3);
  });

  it("parses comma-separated tokens correctly", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    const result = await caller.cdk.addOrder({
      kinguinOrderId: "KG-99999",
      tokenList: "AAA-BBB-CCC, DDD-EEE-FFF, GGG-HHH-III",
    });
    expect(result.tokenCount).toBe(3);
  });

  it("throws error for empty token list", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    await expect(
      caller.cdk.addOrder({ kinguinOrderId: "KG-00000", tokenList: "   " })
    ).rejects.toThrow();
  });

  it("throws FORBIDDEN for regular users", async () => {
    const caller = appRouter.createCaller(makeUserCtx());
    await expect(
      caller.cdk.addOrder({ kinguinOrderId: "KG-11111", tokenList: "AAA-BBB-CCC" })
    ).rejects.toThrow();
  });
});

describe("cdk.autoActivate", () => {
  it("throws NOT_FOUND when order does not exist", async () => {
    const db = await import("./db");
    vi.mocked(db.getAllOrders).mockResolvedValueOnce([]);

    const caller = appRouter.createCaller(makeAdminCtx());
    await expect(caller.cdk.autoActivate({ orderId: 9999 })).rejects.toThrow("Захиалга олдсонгүй");
  });

  it("throws BAD_REQUEST when order has no sessionJson", async () => {
    const db = await import("./db");
    vi.mocked(db.getAllOrders).mockResolvedValueOnce([
      {
        id: 1, userId: 2, productId: 3, status: "form_submitted",
        sessionJson: null, referenceCode: "KZ-001", quantity: 1,
        totalPrice: 10000, customerName: "Test", customerEmail: "t@t.com",
        customerPhone: "99999999", accountEmail: "gpt@test.com",
        notes: null, adminNotes: null, paidAt: null,
        paymentVerifiedAt: null, formSubmittedAt: null,
        activatedAt: null, expiresAt: null,
        createdAt: new Date(), updatedAt: new Date(),
        product: { id: 3, name: "ChatGPT Plus", slug: "chatgpt-plus" },
      } as any,
    ]);

    const caller = appRouter.createCaller(makeAdminCtx());
    await expect(caller.cdk.autoActivate({ orderId: 1 })).rejects.toThrow("sessionJson байхгүй");
  });

  it("throws PRECONDITION_FAILED when no CDK tokens available", async () => {
    const db = await import("./db");
    vi.mocked(db.getAllOrders).mockResolvedValueOnce([
      {
        id: 2, userId: 2, productId: 3, status: "form_submitted",
        sessionJson: JSON.stringify({ accessToken: "tok_test_123" }),
        referenceCode: "KZ-002", quantity: 1,
        totalPrice: 10000, customerName: "Test", customerEmail: "t@t.com",
        customerPhone: "99999999", accountEmail: "gpt@test.com",
        notes: null, adminNotes: null, paidAt: null,
        paymentVerifiedAt: null, formSubmittedAt: null,
        activatedAt: null, expiresAt: null,
        createdAt: new Date(), updatedAt: new Date(),
        product: { id: 3, name: "ChatGPT Plus", slug: "chatgpt-plus" },
      } as any,
    ]);
    vi.mocked(db.getAvailableCdkToken).mockResolvedValueOnce(null);

    const caller = appRouter.createCaller(makeAdminCtx());
    await expect(caller.cdk.autoActivate({ orderId: 2 })).rejects.toThrow("CDK токен байхгүй");
  });
});

// ─── Reviews Tests ─────────────────────────────────────────────────────────────
describe("reviews.create", () => {
  it("throws NOT_FOUND when order does not belong to user", async () => {
    const db = await import("./db");
    vi.mocked(db.getAllOrders).mockResolvedValueOnce([
      { id: 10, userId: 999, productId: 3, status: "completed" } as any,
    ]);

    const caller = appRouter.createCaller(makeUserCtx(2));
    await expect(
      caller.reviews.create({ orderId: 10, rating: 5 })
    ).rejects.toThrow("Захиалга олдсонгүй");
  });

  it("throws BAD_REQUEST when order is not completed", async () => {
    const db = await import("./db");
    vi.mocked(db.getAllOrders).mockResolvedValueOnce([
      { id: 11, userId: 2, productId: 3, status: "processing" } as any,
    ]);

    const caller = appRouter.createCaller(makeUserCtx(2));
    await expect(
      caller.reviews.create({ orderId: 11, rating: 4 })
    ).rejects.toThrow("дууссан захиалгад");
  });

  it("throws CONFLICT when order already has a review", async () => {
    const db = await import("./db");
    vi.mocked(db.getAllOrders).mockResolvedValueOnce([
      { id: 12, userId: 2, productId: 3, status: "completed" } as any,
    ]);
    vi.mocked(db.getReviewByOrder).mockResolvedValueOnce({
      id: 1, orderId: 12, userId: 2, productId: 3, rating: 5,
      comment: "Great!", isVisible: 1, createdAt: new Date(),
    });

    const caller = appRouter.createCaller(makeUserCtx(2));
    await expect(
      caller.reviews.create({ orderId: 12, rating: 5 })
    ).rejects.toThrow("аль хэдийн үнэлгээ");
  });

  it("successfully creates a review for a completed order", async () => {
    const db = await import("./db");
    vi.mocked(db.getAllOrders).mockResolvedValueOnce([
      { id: 13, userId: 2, productId: 3, status: "completed" } as any,
    ]);
    vi.mocked(db.getReviewByOrder).mockResolvedValueOnce(null);
    vi.mocked(db.createReview).mockResolvedValueOnce(undefined);

    const caller = appRouter.createCaller(makeUserCtx(2));
    const result = await caller.reviews.create({
      orderId: 13,
      rating: 5,
      comment: "Маш сайн үйлчилгээ!",
    });
    expect(result.success).toBe(true);
  });

  it("validates rating is between 1 and 5", async () => {
    const caller = appRouter.createCaller(makeUserCtx(2));
    await expect(
      caller.reviews.create({ orderId: 1, rating: 6 })
    ).rejects.toThrow();
    await expect(
      caller.reviews.create({ orderId: 1, rating: 0 })
    ).rejects.toThrow();
  });

  it("throws UNAUTHORIZED for unauthenticated users", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    await expect(
      caller.reviews.create({ orderId: 1, rating: 5 })
    ).rejects.toThrow();
  });
});

describe("reviews.getByProduct", () => {
  it("returns empty array when no reviews exist", async () => {
    const db = await import("./db");
    vi.mocked(db.getReviewsByProduct).mockResolvedValueOnce([]);

    const caller = appRouter.createCaller(makePublicCtx());
    const result = await caller.reviews.getByProduct({ productId: 1 });
    expect(result).toEqual([]);
  });

  it("returns reviews for a product", async () => {
    const db = await import("./db");
    vi.mocked(db.getReviewsByProduct).mockResolvedValueOnce([
      { id: 1, orderId: 1, userId: 2, productId: 1, rating: 5, comment: "Excellent!", isVisible: 1, createdAt: new Date() },
      { id: 2, orderId: 2, userId: 3, productId: 1, rating: 4, comment: "Good", isVisible: 1, createdAt: new Date() },
    ]);

    const caller = appRouter.createCaller(makePublicCtx());
    const result = await caller.reviews.getByProduct({ productId: 1 });
    expect(result).toHaveLength(2);
    expect(result[0].rating).toBe(5);
  });
});

describe("reviews.getRatingSummary", () => {
  it("returns avg and count for a product", async () => {
    const db = await import("./db");
    vi.mocked(db.getProductRatingSummary).mockResolvedValueOnce({ avg: 4.5, count: 10 });

    const caller = appRouter.createCaller(makePublicCtx());
    const result = await caller.reviews.getRatingSummary({ productId: 1 });
    expect(result.avg).toBe(4.5);
    expect(result.count).toBe(10);
  });

  it("returns zero values when no reviews", async () => {
    const db = await import("./db");
    vi.mocked(db.getProductRatingSummary).mockResolvedValueOnce({ avg: 0, count: 0 });

    const caller = appRouter.createCaller(makePublicCtx());
    const result = await caller.reviews.getRatingSummary({ productId: 99 });
    expect(result.avg).toBe(0);
    expect(result.count).toBe(0);
  });
});
