// Database schema for the WooDinh Workshop CMS.
// projects/posts are the CMS-owned content that the public site's build reads at build time.
// Home/About prose: the starting text lives in ../../../build/content.mjs, and the version John
// edits in the CMS is the site_copy table below (overlaid on it at build time).
import { pgTable, text, integer, boolean, timestamp, uuid } from 'drizzle-orm/pg-core';

// The Past Works groupings ("2022 — Now"), shown in position order. Projects point at one by id;
// scripts/seed-eras.ts creates the original two ('recent', 'earlier'). build/content.mjs keeps the
// same two as a fallback if this table is empty.
export const eras = pgTable('eras', {
  id: text('id').primaryKey(),
  heading: text('heading').notNull(),
  position: integer('position').notNull().default(0), // lower = higher on the page
});

export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  era: text('era').notNull().default('recent'), // an `eras.id` below
  year: integer('year'),
  timber: text('timber'),
  dimensions: text('dimensions'),
  joinery: text('joinery'),
  description: text('description'),
  featured: boolean('featured').notNull().default(false),
  status: text('status').notNull().default('draft'), // 'draft' | 'published'
  position: integer('position').notNull().default(0), // drag-to-reorder rank; lower = earlier
  leadPhotoUrl: text('lead_photo_url'),
  leadPhotoPortrait: boolean('lead_photo_portrait').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// Detail photos (4:3) shown lower on a project's page — separate from the one lead photo above.
export const projectPhotos = pgTable('project_photos', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  url: text('url').notNull(),
  position: integer('position').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const posts = pgTable('posts', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  date: text('date').notNull(), // yyyy-mm-dd, authored plain (see build/content.mjs longDate)
  standfirst: text('standfirst'),
  body: text('body').notNull().default(''), // paragraphs separated by a blank line
  photoUrl: text('photo_url'),
  photoPortrait: boolean('photo_portrait').notNull().default(false),
  published: boolean('published').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const enquiries = pgTable('enquiries', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  message: text('message').notNull(),
  state: text('state').notNull().default('new'), // 'new' | 'replied' | 'archived'
  receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
});

// Single-row table (id always 'main') for "everything on the site that isn't a project" —
// the Settings screen from the wireframe.
export const settings = pgTable('settings', {
  id: text('id').primaryKey().default('main'),
  location: text('location').notNull().default('Donvale VIC'),
  timelineNote: text('timeline_note').notNull().default('Hand-cut joints take longer. Every piece is quoted with its own timeline.'),
  timelineNoteShort: text('timeline_note_short').notNull().default('Set per piece — hand-cut joinery takes longer than machined.'),
  acceptingCommissions: boolean('accepting_commissions').notNull().default(true),
  instagram: text('instagram').notNull().default(''),
  signInEmail: text('sign_in_email').notNull(), // the Google account that can sign in to the CMS
  signInEmailAlt: text('sign_in_email_alt'), // optional backup address — either can sign in
  enquiriesEmailedTo: text('enquiries_emailed_to').notNull(), // where new enquiries are emailed; '' turns the emails off
});

// The fixed photo slots on Home and About (hero, workshop, portrait, toolbox, dovetails) —
// one row per slot, absent until John uploads. Slot names live in lib/site-photos.ts and are
// matched by name in build/build.mjs.
export const sitePhotos = pgTable('site_photos', {
  slot: text('slot').primaryKey(),
  url: text('url').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// Editable Home/About wording, one row per field (keys listed in lib/site-copy.ts). A field with
// no row falls back to the wording in build/content.mjs; scripts/seed-copy.ts fills the rows in
// from it once, so the Page wording screen opens with the current text.
export const siteCopy = pgTable('site_copy', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  tokenHash: text('token_hash').notNull().unique(),
  email: text('email').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
