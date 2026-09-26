CREATE TABLE `learning_preferences` (
	`user_id` text PRIMARY KEY NOT NULL,
	`timezone` text DEFAULT 'UTC' NOT NULL,
	`motivation` integer DEFAULT 1 NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `learning_rewards` (
	`user_id` text NOT NULL,
	`activity_id` text NOT NULL,
	`points` integer NOT NULL,
	`created_at` text NOT NULL,
	PRIMARY KEY(`user_id`, `activity_id`)
);
--> statement-breakpoint
CREATE INDEX `rewards_user_created_at` ON `learning_rewards` (`user_id`,`created_at`);
