import { drizzle } from "drizzle-orm/mysql2";
import * as dotenv from "dotenv";
dotenv.config();

const url = process.env.DATABASE_URL;
const db = drizzle(url);

// Test the promise() approach
const rawClient = db.$client?.promise?.() ?? db.$client;
console.log("rawClient type:", typeof rawClient);
console.log("rawClient has execute:", typeof rawClient?.execute);

if (rawClient?.execute) {
  try {
    // Get existing order id
    const [orders] = await rawClient.execute("SELECT id FROM cdkOrders LIMIT 1");
    if (orders.length > 0) {
      const orderId = orders[0].id;
      await rawClient.execute(
        "INSERT INTO cdkTokens (cdkOrderId, token) VALUES (?, ?)",
        [orderId, "TEST-PROMISE-ABC"]
      );
      console.log("✅ Insert via promise() succeeded");
      await rawClient.execute("DELETE FROM cdkTokens WHERE token = 'TEST-PROMISE-ABC'");
      console.log("✅ Cleanup done");
    } else {
      console.log("No cdkOrders found to test with");
    }
  } catch (e) {
    console.error("❌ Error:", e.message);
  }
} else {
  console.log("❌ rawClient.execute not available");
}
