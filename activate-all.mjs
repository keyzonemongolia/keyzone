import { drizzle } from "drizzle-orm/mysql2";
import { sql } from "drizzle-orm";
import dotenv from "dotenv";
dotenv.config();

async function main() {
  const db = drizzle(process.env.DATABASE_URL);
  
  // Set all products to active
  const result = await db.execute(sql`UPDATE products SET status = 'active' WHERE status != 'active'`);
  console.log(`✅ Updated ${result[0].affectedRows} products to active status`);
  
  // Also set isFeatured on top 3 products
  await db.execute(sql`UPDATE products SET isFeatured = 1 WHERE slug IN ('chatgpt-plus', 'claude-pro', 'canva-pro')`);
  console.log("✅ Set featured flag on ChatGPT Plus, Claude Pro, Canva Pro");
  
  // Verify
  const all = await db.execute(sql`SELECT id, name, slug, status, isFeatured FROM products ORDER BY sortOrder`);
  for (const p of all[0]) {
    console.log(`  [${p.id}] ${p.name} | status: ${p.status} | featured: ${p.isFeatured}`);
  }
  
  process.exit(0);
}

main().catch(console.error);
