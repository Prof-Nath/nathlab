CREATE TABLE `learning_certificates` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`skill` text NOT NULL,
	`status` text DEFAULT 'requested' NOT NULL,
	`display_name` text NOT NULL,
	`evidence` text NOT NULL,
	`requested_at` text NOT NULL,
	`issued_at` text,
	`revoked_at` text,
	`revocation_reason` text DEFAULT '' NOT NULL,
	`shared` integer DEFAULT 0 NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`actor_id` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `certificates_user_skill` ON `learning_certificates` (`user_id`,`skill`);--> statement-breakpoint
CREATE TABLE `project_publications` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`submission_id` text NOT NULL,
	`title` text NOT NULL,
	`summary` text NOT NULL,
	`contribution` text NOT NULL,
	`repository` text DEFAULT '' NOT NULL,
	`created_at` text NOT NULL,
	`revoked_at` text
);
--> statement-breakpoint
CREATE INDEX `publications_user_date` ON `project_publications` (`user_id`,`created_at`);