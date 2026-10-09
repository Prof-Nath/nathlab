CREATE TABLE `ai_settings` (
	`id` text PRIMARY KEY NOT NULL,
	`policy` text NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `ai_turns` (
	`user_id` text NOT NULL,
	`request_id` text NOT NULL,
	`context_id` text NOT NULL,
	`fingerprint` text NOT NULL,
	`question` text NOT NULL,
	`response` text NOT NULL,
	`created_at` text NOT NULL,
	PRIMARY KEY(`user_id`, `request_id`)
);
--> statement-breakpoint
CREATE INDEX `ai_turns_user_context_date` ON `ai_turns` (`user_id`,`context_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `ai_usage` (
	`user_id` text NOT NULL,
	`request_id` text NOT NULL,
	`fingerprint` text NOT NULL,
	`plan` text NOT NULL,
	`provider` text NOT NULL,
	`model` text NOT NULL,
	`environment` text NOT NULL,
	`status` text NOT NULL,
	`reserved_micros` integer NOT NULL,
	`cost_micros` integer,
	`input_tokens` integer,
	`output_tokens` integer,
	`usage_source` text DEFAULT 'unknown' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text,
	PRIMARY KEY(`user_id`, `request_id`)
);
--> statement-breakpoint
CREATE INDEX `ai_usage_environment_date` ON `ai_usage` (`environment`,`created_at`);--> statement-breakpoint
CREATE INDEX `ai_usage_user_date` ON `ai_usage` (`user_id`,`created_at`);