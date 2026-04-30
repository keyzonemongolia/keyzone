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
  "chatgpt-plus": "/manus-storage/chatgpt-plus-logo_ebd50922.png",
  "netflix-premium": "/manus-storage/netflix-logo_b4ee51d7.png",
  "spotify-premium": "/manus-storage/spotify-logo_f5932480.png",
  "adobe-creative-cloud": "/manus-storage/adobe-logo_878c02fd.png",
  "figma-professional": "/manus-storage/figma-logo_343ebda4.png",
  "claude-pro": "/manus-storage/claude-pro-logo_9d5988d9.png",
  "youtube-premium": "/manus-storage/youtube-premium-logo_dd322894.png",
  "canva-pro": "/manus-storage/canva-pro-logo_e0282eea.png",
  "microsoft-365": "/manus-storage/microsoft365-logo_1bcadd70.png",
  "notion-plus": "/manus-storage/notion-logo_338ef0e2.png",
  "coursera-plus": "/manus-storage/coursera-logo_73efb5af.png",
  "duolingo-plus": "/manus-storage/duolingo-logo_fe20a2f5.png",
  "disney-plus": "/manus-storage/disneyplus-logo_5a3894f2.png",
  "grammarly-premium": "/manus-storage/grammarly-logo_65aa1933.png",
  "midjourney": "/manus-storage/midjourney-logo_4c09101e.png",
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
