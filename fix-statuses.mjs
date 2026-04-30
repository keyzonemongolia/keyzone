import { drizzle } from "drizzle-orm/mysql2";
import { eq, ne } from "drizzle-orm";
import { mysqlTable, int, varchar, text, timestamp, mysqlEnum } from "drizzle-orm/mysql-core";

const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  status: mysqlEnum("status", ["active", "inactive", "coming_soon"]).default("active").notNull(),
});

const db = drizzle(process.env.DATABASE_URL);

// Set all products to coming_soon
await db.update(products).set({ status: "coming_soon" });

// Set only ChatGPT Plus to active
await db.update(products).set({ status: "active" }).where(eq(products.slug, "chatgpt-plus"));

console.log("✅ Product statuses updated: ChatGPT Plus = active, all others = coming_soon");
process.exit(0);
