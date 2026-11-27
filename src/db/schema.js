import {
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  creditsRemaining: integer('credits_remaining').default(5).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const analyses = pgTable('analyses', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  jobTitle: text('job_title').notNull(),
  companyName: text('company_name'),
  resumeText: text('resume_text').notNull(),
  jobDescription: text('job_description').notNull(),
  atsScore: integer('ats_score').notNull(),
  missingKeywords: jsonb('missing_keywords').notNull(),
  bulletRewrites: jsonb('bullet_rewrites').notNull(),
  interviewQuestions: jsonb('interview_questions').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
