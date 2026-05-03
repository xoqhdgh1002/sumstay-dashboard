import { integer, sqliteTable, text, uniqueIndex, index } from 'drizzle-orm/sqlite-core'

export const platforms = sqliteTable('platforms', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  ical_url: text('ical_url').notNull(),
  color: text('color').notNull(),
  enabled: integer('enabled').notNull().default(1),
  last_sync_at: integer('last_sync_at'),
  last_sync_status: text('last_sync_status'),
  last_sync_error: text('last_sync_error'),
  created_at: integer('created_at').notNull(),
  updated_at: integer('updated_at').notNull(),
})

export const bookings = sqliteTable('bookings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  platform_id: integer('platform_id').notNull().references(() => platforms.id),
  external_uid: text('external_uid').notNull(),
  summary: text('summary'),
  description: text('description'),
  check_in: text('check_in').notNull(),
  check_out: text('check_out').notNull(),
  guest_name: text('guest_name'),
  status: text('status').notNull().default('confirmed'),
  raw_ics: text('raw_ics'),
  first_seen_at: integer('first_seen_at').notNull(),
  last_seen_at: integer('last_seen_at').notNull(),
  created_at: integer('created_at').notNull(),
  updated_at: integer('updated_at').notNull(),
}, (t) => ({
  platformUidUniq: uniqueIndex('platform_uid_uniq').on(t.platform_id, t.external_uid),
  checkInIdx: index('check_in_idx').on(t.check_in),
  checkOutIdx: index('check_out_idx').on(t.check_out),
}))

export const cleanings = sqliteTable('cleanings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  date: text('date').notNull(),
  block_type: text('block_type').notNull().default('half'),
  source: text('source').notNull().default('auto'),
  source_booking_id: integer('source_booking_id'),
  notes: text('notes'),
  done: integer('done').notNull().default(0),
  created_at: integer('created_at').notNull(),
  updated_at: integer('updated_at').notNull(),
}, (t) => ({
  dateUniq: uniqueIndex('cleaning_date_uniq').on(t.date),
}))

export const settings = sqliteTable('settings', {
  id: integer('id').primaryKey(),
  telegram_bot_token: text('telegram_bot_token'),
  telegram_chat_id: text('telegram_chat_id'),
  notify_new_booking: integer('notify_new_booking').notNull().default(1),
  notify_pre_checkin: integer('notify_pre_checkin').notNull().default(1),
  notify_cleaning: integer('notify_cleaning').notNull().default(1),
  cleaning_default_block: text('cleaning_default_block').notNull().default('half'),
  pre_checkin_hour_kst: integer('pre_checkin_hour_kst').notNull().default(18),
  cleaning_reminder_hour_kst: integer('cleaning_reminder_hour_kst').notNull().default(8),
  dashboard_password: text('dashboard_password'),
  updated_at: integer('updated_at').notNull(),
})

export const notificationLog = sqliteTable('notification_log', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  kind: text('kind').notNull(),
  ref_type: text('ref_type').notNull(),
  ref_id: integer('ref_id').notNull(),
  sent_at: integer('sent_at').notNull(),
  success: integer('success').notNull(),
  error: text('error'),
}, (t) => ({
  kindRefUniq: uniqueIndex('kind_ref_uniq').on(t.kind, t.ref_type, t.ref_id),
}))
