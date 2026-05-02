import { drizzle } from "drizzle-orm/mysql2";
import { eq } from "drizzle-orm";
import { mysqlTable, int, varchar, text, mysqlEnum, timestamp, decimal } from "drizzle-orm/mysql-core";
import dotenv from "dotenv";
dotenv.config();

const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 128 }).notNull().unique(),
  imageUrl: text("imageUrl"),
});

const imageMap = {
  "chatgpt-plus": "/uploads/products/chatgpt-plus-logo.png",
  "netflix-premium": "/uploads/products/netflix-logo.png",
  "spotify-premium": "/uploads/products/spotify-logo.png",
  "adobe-creative-cloud": "/uploads/products/adobe-logo.png",
  "figma-professional": "/uploads/products/figma-logo.png",
  "claude-pro": "/uploads/products/claude-pro-logo.png",
  "youtube-premium": "/uploads/products/youtube-premium-logo.png",
  "canva-pro": "/uploads/products/canva-pro-logo.png",
  "microsoft-365": "/uploads/products/microsoft365-logo.png",
  "notion-plus": "/uploads/products/notion-logo.png",
  "coursera-plus": "/uploads/products/coursera-logo.png",
  "duolingo-plus": "/uploads/products/duolingo-logo.png",
  "disney-plus": "/uploads/products/disneyplus-logo.png",
  "grammarly-premium": "/uploads/products/grammarly-logo.png",
  "midjourney": "/uploads/products/midjourney-logo.png",
};

async function main() {
  const db = drizzle(process.env.DATABASE_URL);
  
  for (const [slug, imageUrl] of Object.entries(imageMap)) {
    try {
      await db.update(products).set({ imageUrl }).where(eq(products.slug, slug));
      console.log(`✅ Updated: ${slug} -> ${imageUrl}`);
    } catch (err) {
      console.error(`❌ Failed: ${slug}`, err.message);
    }
  }
  
  console.log("\n✅ All product images updated!");
  process.exit(0);
}

main().catch(console.error);
