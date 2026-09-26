CREATE TABLE `learning_state` (
	`user_id` text PRIMARY KEY NOT NULL,
	`primary_skill` text,
	`resume_lesson` integer DEFAULT 0 NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lesson_progress` (
	`user_id` text NOT NULL,
	`lesson_id` text NOT NULL,
	`draft` text,
	`revision` integer DEFAULT 0 NOT NULL,
	`reasoning_mask` integer DEFAULT 0 NOT NULL,
	`drill_passed` integer DEFAULT 0 NOT NULL,
	`completed_at` text,
	`source` text DEFAULT 'practice' NOT NULL,
	`updated_at` text NOT NULL,
	PRIMARY KEY(`user_id`, `lesson_id`)
);
