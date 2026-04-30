import { getDb } from './server/db';
import { products } from './drizzle/schema';
import { eq, ne } from 'drizzle-orm';

async function main() {
  const db = await getDb();
  if (!db) throw new Error('DB connection failed');

  await db.update(products).set({ status: 'active' }).where(eq(products.slug, 'chatgpt-plus'));
  console.log('✅ chatgpt-plus → active');

  await db.update(products).set({ status: 'coming_soon' }).where(ne(products.slug, 'chatgpt-plus'));
  console.log('✅ all others → coming_soon');

  const all = await db.select({ name: products.name, slug: products.slug, status: products.status }).from(products).orderBy(products.name);
  console.log('\nProducts status:');
  all.forEach((p: any) => console.log(p.status.padEnd(15), p.slug));
}

main().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
