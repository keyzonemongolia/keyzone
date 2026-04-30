ALTER TABLE `products` ADD `category` varchar(100) NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `status` enum('active','inactive','coming_soon') DEFAULT 'active' NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `sortOrder` int DEFAULT 0 NOT NULL;