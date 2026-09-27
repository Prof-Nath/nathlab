CREATE TABLE `feedback_messages` (
	`id` text PRIMARY KEY NOT NULL,
	`ticket_id` text NOT NULL,
	`author_role` text NOT NULL,
	`body` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`ticket_id`) REFERENCES `feedback_tickets`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `feedback_thread` ON `feedback_messages` (`ticket_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `feedback_tickets` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`kind` text NOT NULL,
	`subject` text NOT NULL,
	`context` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `feedback_user_created` ON `feedback_tickets` (`user_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `notice_reads` (
	`user_id` text NOT NULL,
	`notice_id` text NOT NULL,
	`read_at` text NOT NULL,
	PRIMARY KEY(`user_id`, `notice_id`),
	FOREIGN KEY (`notice_id`) REFERENCES `notices`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `notices` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`title` text NOT NULL,
	`body` text NOT NULL,
	`href` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `notices_user_date` ON `notices` (`user_id`,`created_at`);
--> statement-breakpoint
INSERT INTO notices (id,user_id,title,body,href,created_at) VALUES ('release-2026-09-27-feedback',NULL,'A more comfortable learning space','Choose Light, Midnight, Slate or Ocean from Appearance. Report lesson problems from the lesson page, track private feedback conversations and find owner replies here. Drill saving and checkpoint guidance have also been improved.','/updates','2026-09-27T15:30:00.000Z');
