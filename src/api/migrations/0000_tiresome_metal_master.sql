CREATE TABLE `briefings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`date` text NOT NULL,
	`top_risk` text NOT NULL,
	`top_opportunity` text NOT NULL,
	`priorities` text NOT NULL,
	`summary` text NOT NULL,
	`sent_at` integer,
	`created_at` integer
);
--> statement-breakpoint
CREATE TABLE `chat_messages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`role` text NOT NULL,
	`content` text NOT NULL,
	`session_id` text NOT NULL,
	`created_at` integer
);
--> statement-breakpoint
CREATE TABLE `decisions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`context` text NOT NULL,
	`decision` text NOT NULL,
	`reasoning` text NOT NULL,
	`alternatives` text,
	`outcome` text,
	`created_at` integer
);
--> statement-breakpoint
CREATE TABLE `metrics` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`value` real NOT NULL,
	`unit` text,
	`category` text NOT NULL,
	`recorded_at` integer
);
--> statement-breakpoint
CREATE TABLE `startup_context` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`one_liner` text NOT NULL,
	`stage` text NOT NULL,
	`goals` text NOT NULL,
	`founder_name` text NOT NULL,
	`founder_email` text NOT NULL,
	`target_customer` text,
	`competitors` text,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`status` text DEFAULT 'todo' NOT NULL,
	`priority` text DEFAULT 'medium' NOT NULL,
	`due_date` text,
	`created_at` integer,
	`updated_at` integer
);
