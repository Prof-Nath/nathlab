CREATE TABLE `request_limits` (
	`user_id` text NOT NULL,
	`scope` text NOT NULL,
	`bucket` integer NOT NULL,
	`requests` integer NOT NULL,
	PRIMARY KEY(`user_id`, `scope`, `bucket`)
);
--> statement-breakpoint
CREATE INDEX `request_limits_expiry` ON `request_limits` (`bucket`);