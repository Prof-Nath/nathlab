CREATE TABLE `billing_audit` (
	`id` text PRIMARY KEY NOT NULL,
	`actor_id` text NOT NULL,
	`action` text NOT NULL,
	`target` text NOT NULL,
	`detail` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `billing_audit_date` ON `billing_audit` (`created_at`);--> statement-breakpoint
CREATE TABLE `billing_config` (
	`id` text PRIMARY KEY NOT NULL,
	`policy` text NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `billing_events` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`kind` text NOT NULL,
	`environment` text NOT NULL,
	`amount` integer,
	`currency` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `billing_events_user_date` ON `billing_events` (`user_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `billing_subscriptions` (
	`user_id` text PRIMARY KEY NOT NULL,
	`state` text NOT NULL,
	`period_end` text,
	`cancel_at_end` integer DEFAULT 0 NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`provider` text NOT NULL,
	`provider_reference` text NOT NULL,
	`environment` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `pro_grants` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`expires_at` text NOT NULL,
	`revoked_at` text,
	`actor_id` text NOT NULL,
	`reason` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `grants_user_expiry` ON `pro_grants` (`user_id`,`expires_at`);