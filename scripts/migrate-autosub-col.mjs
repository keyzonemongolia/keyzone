import mysql from "mysql2/promise";
import * as dotenv from "dotenv";
dotenv.config();

const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL not set"); process.exit(1); }

const conn = await mysql.createConnection(url);

// Check if autosubResponse column already exists
const [cols] = await conn.execute("SHOW COLUMNS FROM cdkTokens LIKE 'autosubResponse'");
if (cols.length === 0) {
  console.log("Adding autosubResponse column...");
  await conn.execute("ALTER TABLE cdkTokens ADD COLUMN autosubResponse TEXT NULL AFTER assignedToOrderId");
  console.log("✅ autosubResponse column added");
} else {
  console.log("✅ autosubResponse column already exists");
}

// Also ensure orderReviews table exists
const [tables] = await conn.execute("SHOW TABLES LIKE 'orderReviews'");
if (tables.length === 0) {
  console.log("Creating orderReviews table...");
  await conn.execute(`
    CREATE TABLE orderReviews (
      id INT AUTO_INCREMENT PRIMARY KEY,
      orderId INT NOT NULL UNIQUE,
      userId INT NOT NULL,
      productId INT NOT NULL,
      rating INT NOT NULL,
      comment TEXT,
      isVisible INT NOT NULL DEFAULT 1,
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  console.log("✅ orderReviews table created");
} else {
  console.log("✅ orderReviews table already exists");
}

await conn.end();
console.log("Migration complete.");
