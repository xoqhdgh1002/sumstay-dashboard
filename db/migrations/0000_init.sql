CREATE TABLE `bookings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`platform_id` integer NOT NULL,
	`external_uid` text NOT NULL,
	`summary` text,
	`description` text,
	`check_in` text NOT NULL,
	`check_out` text NOT NULL,
	`guest_name` text,
	`status` text DEFAULT 'confirmed' NOT NULL,
	`raw_ics` text,
	`first_seen_at` integer NOT NULL,
	`last_seen_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`platform_id`) REFERENCES `platforms`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `platform_uid_uniq` ON `bookings` (`platform_id`,`external_uid`);--> statement-breakpoint
CREATE INDEX `check_in_idx` ON `bookings` (`check_in`);--> statement-breakpoint
CREATE INDEX `check_out_idx` ON `bookings` (`check_out`);--> statement-breakpoint
CREATE TABLE `cleanings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`date` text NOT NULL,
	`block_type` text DEFAULT 'half' NOT NULL,
	`source` text DEFAULT 'auto' NOT NULL,
	`source_booking_id` integer,
	`notes` text,
	`done` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `cleaning_date_uniq` ON `cleanings` (`date`);--> statement-breakpoint
CREATE TABLE `notification_log` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`kind` text NOT NULL,
	`ref_type` text NOT NULL,
	`ref_id` integer NOT NULL,
	`sent_at` integer NOT NULL,
	`success` integer NOT NULL,
	`error` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `kind_ref_uniq` ON `notification_log` (`kind`,`ref_type`,`ref_id`);--> statement-breakpoint
CREATE TABLE `platforms` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`ical_url` text NOT NULL,
	`color` text NOT NULL,
	`enabled` integer DEFAULT 1 NOT NULL,
	`last_sync_at` integer,
	`last_sync_status` text,
	`last_sync_error` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`telegram_bot_token` text,
	`telegram_chat_id` text,
	`notify_new_booking` integer DEFAULT 1 NOT NULL,
	`notify_pre_checkin` integer DEFAULT 1 NOT NULL,
	`notify_cleaning` integer DEFAULT 1 NOT NULL,
	`cleaning_default_block` text DEFAULT 'half' NOT NULL,
	`pre_checkin_hour_kst` integer DEFAULT 18 NOT NULL,
	`cleaning_reminder_hour_kst` integer DEFAULT 8 NOT NULL,
	`dashboard_password` text,
	`updated_at` integer NOT NULL
);
