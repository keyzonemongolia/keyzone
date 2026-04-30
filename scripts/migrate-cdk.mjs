import { createConnection } from "mysql2/promise";
import * as dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, "../.env") });

const sql = `
CREATE TABLE IF NOT EXISTS \`cdkOrders\` (
  \`id\` int AUTO_INCREMENT NOT NULL,
  \`kinguinOrderId\` varchar(100) NOT NULL,
  \`productId\` int NOT NULL,
  \`totalTokens\` int NOT NULL DEFAULT 0,
  \`usedTokens\` int NOT NULL DEFAULT 0,
  \`notes\` text,
  \`createdAt\` timestamp NOT NULL DEFAULT (now()),
  \`updatedAt\` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT \`cdkOrders_id\` PRIMARY KEY(\`id\`)
);

CREATE TABLE IF NOT EXISTS \`cdkTokens\` (
  \`id\` int AUTO_INCREMENT NOT NULL,
  \`cdkOrderId\` int NOT NULL,
  \`token\` varchar(100) NOT NULL,
  \`status\` enum('unused','assigned','used','failed') NOT NULL DEFAULT 'unused',
  \`assignedToOrderId\` int,
  \`autosubResponse\` text,
  \`usedAt\` timestamp,
  \`createdAt\` timestamp NOT NULL DEFAULT (now()),
  \`updatedAt\` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT \`cdkTokens_id\` PRIMARY KEY(\`id\`),
  CONSTRAINT \`cdkTokens_token_unique\` UNIQUE(\`token\`)
);
`;

const conn = await createConnection(process.env.DATABASE_URL);
const statements = sql.split(";").map(s => s.trim()).filter(Boolean);
for (const stmt of statements) {
  console.log("Running:", stmt.substring(0, 60) + "...");
  await conn.execute(stmt);
}
await conn.end();
console.log("✅ CDK tables created successfully");
