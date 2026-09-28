CREATE TABLE `project_drafts` (
	`user_id` text NOT NULL,
	`module_id` text NOT NULL,
	`content` text NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`updated_at` text NOT NULL,
	PRIMARY KEY(`user_id`, `module_id`)
);
--> statement-breakpoint
CREATE TABLE `project_submissions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`module_id` text NOT NULL,
	`content` text NOT NULL,
	`rubric` text NOT NULL,
	`status` text DEFAULT 'submitted' NOT NULL,
	`feedback` text DEFAULT '' NOT NULL,
	`review_checks` text DEFAULT '[]' NOT NULL,
	`review_id` text,
	`reviewed_at` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `projects_user_module_date` ON `project_submissions` (`user_id`,`module_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `projects_status_date` ON `project_submissions` (`status`,`created_at`);