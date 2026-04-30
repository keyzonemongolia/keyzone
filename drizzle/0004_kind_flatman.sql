ALTER TABLE `orders` MODIFY COLUMN `status` enum('pending','payment_verifying','payment_verified','form_pending','form_submitted','processing','completed','rejected','need_correction','cancelled') NOT NULL DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE `orders` ADD `paymentVerifiedAt` timestamp;--> statement-breakpoint
ALTER TABLE `orders` ADD `formSubmittedAt` timestamp;