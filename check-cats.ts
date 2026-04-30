import { getDb } from './server/db';
import { products } from './drizzle/schema';

async function main() {
  const db = await getDb();
  if (!db) throw new Error('no db');
  const all = await db.select({ name: products.name, category: products.category }).from(products).orderBy(products.category);
  all.forEach((p: any) => console.log(p.category?.padEnd(20), p.name));
}
main().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
