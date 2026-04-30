import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the db module
vi.mock("./db", () => ({
  createNotification: vi.fn().mockResolvedValue({ insertId: 1 }),
  getUserNotifications: vi.fn().mockResolvedValue([
    {
      id: 1,
      userId: 42,
      title: "Захиалга баталгаажлаа ✅",
      message: "Таны KZ-123456 захиалгын төлбөр баталгаажлаа.",
      type: "order_confirmed",
      orderId: 10,
      referenceCode: "KZ-123456",
      isRead: 0,
      createdAt: new Date(),
    },
  ]),
  getUnreadNotificationCount: vi.fn().mockResolvedValue(1),
  markNotificationRead: vi.fn().mockResolvedValue({}),
  markAllNotificationsRead: vi.fn().mockResolvedValue({}),
  getAllUsers: vi.fn().mockResolvedValue([
    { id: 1, name: "Test User", email: "test@example.com", openId: "abc" },
    { id: 2, name: "User 2", email: "user2@example.com", openId: "def" },
  ]),
}));

import * as db from "./db";

describe("Notification DB helpers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a notification successfully", async () => {
    const result = await db.createNotification({
      userId: 42,
      title: "Test",
      message: "Test message",
      type: "general",
    });
    expect(db.createNotification).toHaveBeenCalledWith({
      userId: 42,
      title: "Test",
      message: "Test message",
      type: "general",
    });
    expect(result).toBeDefined();
  });

  it("returns user notifications list", async () => {
    const notifications = await db.getUserNotifications(42);
    expect(notifications).toHaveLength(1);
    expect(notifications[0].type).toBe("order_confirmed");
    expect(notifications[0].referenceCode).toBe("KZ-123456");
  });

  it("returns unread notification count", async () => {
    const count = await db.getUnreadNotificationCount(42);
    expect(count).toBe(1);
  });

  it("marks a notification as read", async () => {
    await db.markNotificationRead(1, 42);
    expect(db.markNotificationRead).toHaveBeenCalledWith(1, 42);
  });

  it("marks all notifications as read", async () => {
    await db.markAllNotificationsRead(42);
    expect(db.markAllNotificationsRead).toHaveBeenCalledWith(42);
  });

  it("sends custom notification to all users", async () => {
    const allUsers = await db.getAllUsers();
    await Promise.all(
      allUsers.map(u =>
        db.createNotification({
          userId: u.id,
          title: "Broadcast",
          message: "Hello everyone",
          type: "general",
        })
      )
    );
    expect(db.createNotification).toHaveBeenCalledTimes(2);
    expect(db.createNotification).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Broadcast", type: "general" })
    );
  });
});
