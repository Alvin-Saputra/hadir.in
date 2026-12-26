import { relations, sql } from 'drizzle-orm'
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  smallint,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'
import type { SectionContent, SectionType, ThemeConfig } from '../../shared/schemas/invitations'

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 100 }).notNull(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  password_hash: varchar('password_hash', { length: 255 }),
  role: varchar('role', { length: 20 }).default('user').$type<'user' | 'admin'>().notNull(),
  created_at: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updated_at: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
})

export const invitations = pgTable(
  'invitations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    user_id: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    slug: varchar('slug', { length: 100 }).unique().notNull(),
    title: varchar('title', { length: 150 }).notNull(),
    event_category: varchar('event_category', { length: 30 }).notNull().default('general'),
    template_key: varchar('template_key', { length: 50 }).notNull().default('minimalist-01'),
    theme_config: jsonb('theme_config').$type<ThemeConfig>().notNull().default({
      primary_color: '#2D4F3E',
      background_color: '#FAF9F6',
      text_color: '#1F2937',
      font_family: 'Inter',
    }),
    og_image_url: text('og_image_url'),
    is_published: boolean('is_published').default(false).notNull(),
    is_paid: boolean('is_paid').default(false).notNull(),
    expires_at: timestamp('expires_at', { withTimezone: true }),
    created_at: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('idx_invitations_user_id').on(table.user_id)],
)

export const invitationSections = pgTable(
  'invitation_sections',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    invitation_id: uuid('invitation_id')
      .notNull()
      .references(() => invitations.id, { onDelete: 'cascade' }),
    section_type: varchar('section_type', { length: 30 }).$type<SectionType>().notNull(),
    sort_order: integer('sort_order').notNull().default(0),
    is_visible: boolean('is_visible').notNull().default(true),
    content: jsonb('content')
      .$type<SectionContent>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    updated_at: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('idx_sections_invitation_order').on(table.invitation_id, table.sort_order)],
)

export const rsvps = pgTable(
  'rsvps',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    invitation_id: uuid('invitation_id')
      .notNull()
      .references(() => invitations.id, { onDelete: 'cascade' }),
    guest_name: varchar('guest_name', { length: 100 }).notNull(),
    attendance_status: varchar('attendance_status', { length: 20 })
      .$type<'attending' | 'not_attending' | 'maybe'>()
      .notNull(),
    guest_count: smallint('guest_count').notNull().default(1),
    message: text('message'),
    created_at: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_rsvps_invitation_created').on(table.invitation_id, table.created_at.desc()),
  ],
)

export const mediaAssets = pgTable(
  'media_assets',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    invitation_id: uuid('invitation_id')
      .notNull()
      .references(() => invitations.id, { onDelete: 'cascade' }),
    user_id: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    storage_provider: varchar('storage_provider', { length: 20 })
      .$type<'cloudinary' | 'r2'>()
      .notNull()
      .default('cloudinary'),
    storage_key: varchar('storage_key', { length: 255 }).notNull(),
    url: text('url').notNull(),
    file_size_bytes: integer('file_size_bytes'),
    created_at: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('idx_media_assets_invitation_id').on(table.invitation_id)],
)

export const usersRelations = relations(users, ({ many }) => ({
  invitations: many(invitations),
  mediaAssets: many(mediaAssets),
}))

export const invitationsRelations = relations(invitations, ({ one, many }) => ({
  user: one(users, {
    fields: [invitations.user_id],
    references: [users.id],
  }),
  sections: many(invitationSections),
  rsvps: many(rsvps),
  mediaAssets: many(mediaAssets),
}))

export const invitationSectionsRelations = relations(invitationSections, ({ one }) => ({
  invitation: one(invitations, {
    fields: [invitationSections.invitation_id],
    references: [invitations.id],
  }),
}))

export const rsvpsRelations = relations(rsvps, ({ one }) => ({
  invitation: one(invitations, {
    fields: [rsvps.invitation_id],
    references: [invitations.id],
  }),
}))

export const mediaAssetsRelations = relations(mediaAssets, ({ one }) => ({
  invitation: one(invitations, {
    fields: [mediaAssets.invitation_id],
    references: [invitations.id],
  }),
  user: one(users, {
    fields: [mediaAssets.user_id],
    references: [users.id],
  }),
}))
