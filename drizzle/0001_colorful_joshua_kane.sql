CREATE TABLE `automation_rules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`ruleName` varchar(255) NOT NULL,
	`triggerType` varchar(50) NOT NULL,
	`triggerValue` int NOT NULL,
	`targetContractAddress` varchar(42) NOT NULL,
	`functionSignature` varchar(255) NOT NULL,
	`parameters` text NOT NULL,
	`isActive` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `automation_rules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gas_alerts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`thresholdGwei` int NOT NULL,
	`isActive` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `gas_alerts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tracked_wallets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`walletAddress` varchar(42) NOT NULL,
	`label` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `tracked_wallets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transaction_cache` (
	`id` int AUTO_INCREMENT NOT NULL,
	`txHash` varchar(66) NOT NULL,
	`fromAddress` varchar(42),
	`toAddress` varchar(42),
	`gasPrice` varchar(50),
	`gasUsed` varchar(50),
	`blockNumber` int,
	`timestamp` timestamp,
	`value` varchar(50),
	`status` varchar(20),
	`cachedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `transaction_cache_id` PRIMARY KEY(`id`),
	CONSTRAINT `transaction_cache_txHash_unique` UNIQUE(`txHash`)
);
--> statement-breakpoint
ALTER TABLE `automation_rules` ADD CONSTRAINT `automation_rules_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `gas_alerts` ADD CONSTRAINT `gas_alerts_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `tracked_wallets` ADD CONSTRAINT `tracked_wallets_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;