import {
  sqliteTable,
  text,
  integer,
  index,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/sqlite-core";
export const aiSettings = sqliteTable('ai_settings',{id:text('id').primaryKey(),policy:text('policy').notNull(),revision:integer('revision').notNull().default(0),updatedAt:text('updated_at').notNull()});
export const aiTurns = sqliteTable('ai_turns',{userId:text('user_id').notNull(),requestId:text('request_id').notNull(),contextId:text('context_id').notNull(),fingerprint:text('fingerprint').notNull(),question:text('question').notNull(),response:text('response').notNull(),createdAt:text('created_at').notNull()},t=>[primaryKey({columns:[t.userId,t.requestId]}),index('ai_turns_user_context_date').on(t.userId,t.contextId,t.createdAt)]);
export const aiUsage = sqliteTable('ai_usage',{userId:text('user_id').notNull(),requestId:text('request_id').notNull(),fingerprint:text('fingerprint').notNull(),plan:text('plan').notNull(),provider:text('provider').notNull(),model:text('model').notNull(),environment:text('environment').notNull(),status:text('status').notNull(),reservedMicros:integer('reserved_micros').notNull(),costMicros:integer('cost_micros'),inputTokens:integer('input_tokens'),outputTokens:integer('output_tokens'),usageSource:text('usage_source').notNull().default('unknown'),createdAt:text('created_at').notNull(),updatedAt:text('updated_at')},t=>[primaryKey({columns:[t.userId,t.requestId]}),index('ai_usage_environment_date').on(t.environment,t.createdAt),index('ai_usage_user_date').on(t.userId,t.createdAt)]);
export const profiles = sqliteTable("profiles", {
  userId: text("user_id").primaryKey(),
  email: text("email").notNull(),
  name: text("name").notNull(),
  linkedin: text("linkedin").notNull().default(""),
  avatar: text("avatar").notNull().default("neutral"),
  analyticsConsent: integer("analytics_consent").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});
export const subscriptions = sqliteTable("newsletter_subscriptions", {
  userId: text("user_id").primaryKey(),
  email: text("email").notNull(),
  active: integer("active").notNull().default(1),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});
export const activity = sqliteTable(
  "activity",
  {
    id: text("id").primaryKey(),
    visitorId: text("visitor_id").notNull(),
    userId: text("user_id"),
    kind: text("kind").notNull(),
    target: text("target").notNull(),
    day: text("day").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (t) => [
    index("activity_day_kind").on(t.day, t.kind),
    index("activity_user").on(t.userId),
  ],
);
export const learningState = sqliteTable("learning_state", {
  userId: text("user_id").primaryKey(),
  primarySkill: text("primary_skill"),
  resumeLesson: integer("resume_lesson").notNull().default(0),
  resumeLessonId: text("resume_lesson_id"),
  gatePolicy: integer("gate_policy").notNull().default(0),
  gateFloor: integer("gate_floor").notNull().default(1),
  updatedAt: text("updated_at").notNull(),
});
export const lessonProgress = sqliteTable(
  "lesson_progress",
  {
    userId: text("user_id").notNull(),
    lessonId: text("lesson_id").notNull(),
    draft: text("draft"),
    revision: integer("revision").notNull().default(0),
    reasoningMask: integer("reasoning_mask").notNull().default(0),
    drillPassed: integer("drill_passed").notNull().default(0),
    completedAt: text("completed_at"),
    source: text("source").notNull().default("practice"),
    updatedAt: text("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId] })],
);
export const learningRewards = sqliteTable(
  "learning_rewards",
  {
    userId: text("user_id").notNull(),
    activityId: text("activity_id").notNull(),
    points: integer("points").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.activityId] }),
    index("rewards_user_created_at").on(t.userId, t.createdAt),
  ],
);
export const learningPreferences = sqliteTable("learning_preferences", {
  userId: text("user_id").primaryKey(),
  timezone: text("timezone").notNull().default("UTC"),
  motivation: integer("motivation").notNull().default(1),
  updatedAt: text("updated_at").notNull(),
});
export const feedbackTickets = sqliteTable(
  "feedback_tickets",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    kind: text("kind").notNull(),
    subject: text("subject").notNull(),
    context: text("context").notNull().default(""),
    status: text("status").notNull().default("open"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (t) => [index("feedback_user_created").on(t.userId, t.createdAt)],
);
export const feedbackMessages = sqliteTable(
  "feedback_messages",
  {
    id: text("id").primaryKey(),
    ticketId: text("ticket_id")
      .notNull()
      .references(() => feedbackTickets.id),
    authorRole: text("author_role").notNull(),
    body: text("body").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (t) => [index("feedback_thread").on(t.ticketId, t.createdAt)],
);
export const notices = sqliteTable(
  "notices",
  {
    id: text("id").primaryKey(),
    userId: text("user_id"),
    title: text("title").notNull(),
    body: text("body").notNull(),
    href: text("href").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (t) => [index("notices_user_date").on(t.userId, t.createdAt)],
);
export const noticeReads = sqliteTable(
  "notice_reads",
  {
    userId: text("user_id").notNull(),
    noticeId: text("notice_id")
      .notNull()
      .references(() => notices.id),
    readAt: text("read_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.noticeId] })],
);

export const moduleAssessments = sqliteTable(
  "module_assessments",
  {
    userId: text("user_id").notNull(),
    moduleId: text("module_id").notNull(),
    variant: integer("variant").notNull(),
    learnerName: text("learner_name").notNull(),
    passedMask: integer("passed_mask").notNull().default(0),
    attempts: integer("attempts").notNull().default(0),
    draft: text("draft").notNull().default(""),
    revision: integer("revision").notNull().default(0),
    completedAt: text("completed_at"),
    updatedAt: text("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.moduleId] })],
);

export const projectDrafts = sqliteTable(
  "project_drafts",
  {
    userId: text("user_id").notNull(),
    moduleId: text("module_id").notNull(),
    content: text("content").notNull(),
    revision: integer("revision").notNull().default(0),
    updatedAt: text("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.moduleId] })],
);
export const projectSubmissions = sqliteTable(
  "project_submissions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    moduleId: text("module_id").notNull(),
    content: text("content").notNull(),
    rubric: text("rubric").notNull(),
    status: text("status").notNull().default("submitted"),
    feedback: text("feedback").notNull().default(""),
    reviewChecks: text("review_checks").notNull().default("[]"),
    reviewId: text("review_id"),
    reviewedAt: text("reviewed_at"),
    createdAt: text("created_at").notNull(),
  },
  (t) => [
    index("projects_user_module_date").on(t.userId, t.moduleId, t.createdAt),
    index("projects_status_date").on(t.status, t.createdAt),
  ],
);

export const milestoneProgress = sqliteTable(
  "milestone_progress",
  {
    userId: text("user_id").notNull(),
    milestoneId: text("milestone_id").notNull(),
    draft: text("draft").notNull().default(""),
    revision: integer("revision").notNull().default(0),
    passedAt: text("passed_at"),
    updatedAt: text("updated_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.milestoneId] })],
);

// V27 additions. Existing learning and evidence tables are untouched.
export const billingConfig = sqliteTable('billing_config', {
 id: text('id').primaryKey(), policy: text('policy').notNull(), revision:integer('revision').notNull().default(0), updatedAt:text('updated_at').notNull(),
});
export const proGrants = sqliteTable('pro_grants', {
 id:text('id').primaryKey(), userId:text('user_id').notNull(), expiresAt:text('expires_at').notNull(), revokedAt:text('revoked_at'), actorId:text('actor_id').notNull(), reason:text('reason').notNull(), createdAt:text('created_at').notNull(),
},t=>[index('grants_user_expiry').on(t.userId,t.expiresAt)]);
export const billingAudit = sqliteTable('billing_audit', {
 id:text('id').primaryKey(), actorId:text('actor_id').notNull(), action:text('action').notNull(), target:text('target').notNull(), detail:text('detail').notNull(), createdAt:text('created_at').notNull(),
},t=>[index('billing_audit_date').on(t.createdAt)]);
export const billingSubscriptions = sqliteTable('billing_subscriptions', {
 userId:text('user_id').primaryKey(), state:text('state').notNull(), periodEnd:text('period_end'), cancelAtEnd:integer('cancel_at_end').notNull().default(0), revision:integer('revision').notNull().default(0), provider:text('provider').notNull(), providerReference:text('provider_reference').notNull(), environment:text('environment').notNull(), updatedAt:text('updated_at').notNull(),
});
export const billingEvents = sqliteTable('billing_events', {
 id:text('id').primaryKey(), userId:text('user_id').notNull(), kind:text('kind').notNull(), environment:text('environment').notNull(), amount:integer('amount'), currency:text('currency'), createdAt:text('created_at').notNull(),
},t=>[index('billing_events_user_date').on(t.userId,t.createdAt)]);
export const billingLegacyAccess = sqliteTable('billing_legacy_access', {
 userId:text('user_id').primaryKey(), protectedAt:text('protected_at').notNull(),
});

// Private beta evidence lifecycle. Existing learner tables and records are unchanged.
export const learningCertificates=sqliteTable('learning_certificates',{
 id:text('id').primaryKey(),userId:text('user_id').notNull(),skill:text('skill').notNull(),status:text('status').notNull().default('requested'),displayName:text('display_name').notNull(),evidence:text('evidence').notNull(),requestedAt:text('requested_at').notNull(),issuedAt:text('issued_at'),revokedAt:text('revoked_at'),revocationReason:text('revocation_reason').notNull().default(''),shared:integer('shared').notNull().default(0),revision:integer('revision').notNull().default(0),actorId:text('actor_id'),
},t=>[uniqueIndex('certificates_user_skill').on(t.userId,t.skill)]);
export const projectPublications=sqliteTable('project_publications',{
 id:text('id').primaryKey(),userId:text('user_id').notNull(),submissionId:text('submission_id').notNull(),title:text('title').notNull(),summary:text('summary').notNull(),contribution:text('contribution').notNull(),repository:text('repository').notNull().default(''),createdAt:text('created_at').notNull(),revokedAt:text('revoked_at'),
},t=>[index('publications_user_date').on(t.userId,t.createdAt)]);

export const requestLimits = sqliteTable('request_limits', {
 userId:text('user_id').notNull(), scope:text('scope').notNull(),
 bucket:integer('bucket').notNull(), requests:integer('requests').notNull(),
},t=>[primaryKey({columns:[t.userId,t.scope,t.bucket]}),index('request_limits_expiry').on(t.bucket)]);
