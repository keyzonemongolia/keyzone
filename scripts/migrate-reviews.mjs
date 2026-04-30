import "dotenv/config";
import mysql from "mysql2/promise";

const sql = `
CREATE TABLE IF NOT EXISTS \`orderReviews\` (
  \`id\` int AUTO_INCREMENT NOT NULL,
  \`orderId\` int NOT NULL,
  \`userId\` int NOT NULL,
  \`productId\` int NOT NULL,
  \`rating\` int NOT NULL,
  \`comment\` text,
  \`isVisible\` int NOT NULL DEFAULT 1,
  \`createdAt\` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT \`orderReviews_id\` PRIMARY KEY(\`id\`),
  CONSTRAINT \`orderReviews_orderId_unique\` UNIQUE(\`orderId\`)
);
`;

const conn = await mysql.createConnection(process.env.DATABASE_URL);
console.log("Running orderReviews migration...");
await conn.execute(sql);
console.log("✅ orderReviews table created successfully");
await conn.end();
