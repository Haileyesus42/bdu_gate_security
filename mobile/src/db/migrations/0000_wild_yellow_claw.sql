CREATE TABLE `laptops` (
	`serial_number` text PRIMARY KEY NOT NULL,
	`brand` text NOT NULL,
	`model` text NOT NULL,
	`student_id` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `scans` (
	`id` text PRIMARY KEY NOT NULL,
	`student_id` text NOT NULL,
	`laptop_serial` text NOT NULL,
	`result` text NOT NULL,
	`scanned_at` text NOT NULL,
	`gatekeeper_id` text NOT NULL,
	`gate_station` text NOT NULL,
	`synced_at` text
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `students` (
	`student_id` text PRIMARY KEY NOT NULL,
	`full_name` text NOT NULL,
	`department` text NOT NULL,
	`registered_at` text NOT NULL
);
