import { drizzle } from "drizzle-orm/mysql2";
import * as dotenv from "dotenv";
dotenv.config();

const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL not set"); process.exit(1); }

const db = drizzle(url);
console.log("db keys:", Object.keys(db));
console.log("db.$client:", typeof db.$client);
console.log("db.session:", typeof db.session);

// Try to get the underlying connection
const client = db.$client;
console.log("client type:", typeof client);
if (client) {
  console.log("client keys:", Object.keys(client));
  // Try execute
  try {
    const [rows] = await client.execute("SELECT 1 as test");
    console.log("✅ client.execute works:", rows);
  } catch (e) {
    console.log("client.execute error:", e.message);
    // Try query
    try {
      const [rows2] = await client.query("SELECT 1 as test");
      console.log("✅ client.query works:", rows2);
    } catch (e2) {
      console.log("client.query error:", e2.message);
    }
  }
}
