CREATE TABLE `module_assessments` (
	`user_id` text NOT NULL,
	`module_id` text NOT NULL,
	`variant` integer NOT NULL,
	`learner_name` text NOT NULL,
	`passed_mask` integer DEFAULT 0 NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`draft` text DEFAULT '' NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`completed_at` text,
	`updated_at` text NOT NULL,
	PRIMARY KEY(`user_id`, `module_id`)
);
--> statement-breakpoint
ALTER TABLE `learning_state` ADD `gate_policy` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `learning_state` ADD `gate_floor` integer DEFAULT 1 NOT NULL;