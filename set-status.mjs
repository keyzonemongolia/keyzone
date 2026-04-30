import { db } from './server/db.js';
import { products } from './drizzle/schema.js';
import { eq, ne } from 'drizzle-orm';

async function main() {
  // Set chatgpt-plus to active
  await db.update(products).set({ status: 'active' }).where(eq(products.slug, 'chatgpt-plus'));
  console.log('✅ chatgpt-plus → active');

  // Set all others to coming_soon
  const result = await db.update(products).set({ status: 'coming_soon' }).where(ne(products.slug, 'chatgpt-plus'));
  console.log('✅ all others → coming_soon');

  // Verify
  const all = await db.select({ name: products.name, slug: products.slug, status: products.status }).from(products).orderBy(products.name);
  console.log('\nProducts status:');
  all.forEach(p => console.log(p.status.padEnd(15), p.slug));
}

main().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
