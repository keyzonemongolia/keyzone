import mysql from "mysql2/promise";
import * as dotenv from "dotenv";
dotenv.config();

const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL not set"); process.exit(1); }

const conn = await mysql.createConnection(url);

// Check actual columns in cdkTokens
const [cols] = await conn.execute("SHOW COLUMNS FROM cdkTokens");
console.log("cdkTokens columns:", cols.map(c => c.Field));

// Check if there's a cdkOrders row to use
const [orders] = await conn.execute("SELECT id, kinguinOrderId FROM cdkOrders LIMIT 5");
console.log("Existing cdkOrders:", orders);

// Try a direct insert
if (orders.length > 0) {
  const orderId = orders[0].id;
  try {
    await conn.execute(
      "INSERT INTO cdkTokens (cdkOrderId, token) VALUES (?, ?)",
      [orderId, "TEST-TOKEN-XYZ"]
    );
    console.log("✅ Direct SQL insert succeeded");
    // Clean up
    await conn.execute("DELETE FROM cdkTokens WHERE token = 'TEST-TOKEN-XYZ'");
  } catch (e) {
    console.error("❌ Direct SQL insert failed:", e.message);
  }
}

await conn.end();
