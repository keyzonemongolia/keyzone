CREATE TABLE `cdkOrders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`kinguinOrderId` varchar(100) NOT NULL,
	`productId` int NOT NULL,
	`totalTokens` int NOT NULL DEFAULT 0,
	`usedTokens` int NOT NULL DEFAULT 0,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cdkOrders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cdkTokens` (
	`id` int AUTO_INCREMENT NOT NULL,
	`cdkOrderId` int NOT NULL,
	`token` varchar(100) NOT NULL,
	`status` enum('unused','assigned','used','failed') NOT NULL DEFAULT 'unused',
	`assignedToOrderId` int,
	`autosubResponse` text,
	`usedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cdkTokens_id` PRIMARY KEY(`id`),
	CONSTRAINT `cdkTokens_token_unique` UNIQUE(`token`)
);
