CREATE TABLE `milestone_progress` (
	`user_id` text NOT NULL,
	`milestone_id` text NOT NULL,
	`draft` text DEFAULT '' NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`passed_at` text,
	`updated_at` text NOT NULL,
	PRIMARY KEY(`user_id`, `milestone_id`)
);
