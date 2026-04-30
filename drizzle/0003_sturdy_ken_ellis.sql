CREATE TABLE `testimonials` (
	`id` int AUTO_INCREMENT NOT NULL,
	`customerName` varchar(255) NOT NULL,
	`content` text NOT NULL,
	`rating` int NOT NULL DEFAULT 5,
	`productName` varchar(255),
	`isVisible` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `testimonials_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `orders` MODIFY COLUMN `status` enum('pending','paid','processing','completed','failed','cancelled') NOT NULL DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE `orders` ADD `customerPhone` varchar(50);--> statement-breakpoint
ALTER TABLE `orders` ADD `accountEmail` varchar(320);--> statement-breakpoint
ALTER TABLE `orders` ADD `sessionJson` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `adminNotes` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `paidAt` timestamp;--> statement-breakpoint
ALTER TABLE `orders` ADD `activatedAt` timestamp;--> statement-breakpoint
ALTER TABLE `orders` ADD `expiresAt` timestamp;