import {sqliteTable,text,integer,index,primaryKey} from "drizzle-orm/sqlite-core";
export const profiles=sqliteTable("profiles",{
 userId:text("user_id").primaryKey(),email:text("email").notNull(),
 name:text("name").notNull(),linkedin:text("linkedin").notNull().default(""),
 analyticsConsent:integer("analytics_consent").notNull().default(0),
 createdAt:text("created_at").notNull(),updatedAt:text("updated_at").notNull()
});
export const subscriptions=sqliteTable("newsletter_subscriptions",{
 userId:text("user_id").primaryKey(),email:text("email").notNull(),
 active:integer("active").notNull().default(1),createdAt:text("created_at").notNull(),
 updatedAt:text("updated_at").notNull()
});
export const activity=sqliteTable("activity",{
 id:text("id").primaryKey(),visitorId:text("visitor_id").notNull(),userId:text("user_id"),
 kind:text("kind").notNull(),target:text("target").notNull(),
 day:text("day").notNull(),createdAt:text("created_at").notNull()
},t=>[index("activity_day_kind").on(t.day,t.kind),index("activity_user").on(t.userId)]);
export const learningState=sqliteTable("learning_state",{
 userId:text("user_id").primaryKey(),primarySkill:text("primary_skill"),
 resumeLesson:integer("resume_lesson").notNull().default(0),resumeLessonId:text("resume_lesson_id"),updatedAt:text("updated_at").notNull()
});
export const lessonProgress=sqliteTable("lesson_progress",{
 userId:text("user_id").notNull(),lessonId:text("lesson_id").notNull(),
 draft:text("draft"),revision:integer("revision").notNull().default(0),
 reasoningMask:integer("reasoning_mask").notNull().default(0),
 drillPassed:integer("drill_passed").notNull().default(0),
 completedAt:text("completed_at"),source:text("source").notNull().default("practice"),updatedAt:text("updated_at").notNull()
},t=>[primaryKey({columns:[t.userId,t.lessonId]})]);
export const learningRewards=sqliteTable("learning_rewards",{
 userId:text("user_id").notNull(),activityId:text("activity_id").notNull(),
 points:integer("points").notNull(),createdAt:text("created_at").notNull()
},t=>[primaryKey({columns:[t.userId,t.activityId]}),index("rewards_user_created_at").on(t.userId,t.createdAt)]);
export const learningPreferences=sqliteTable("learning_preferences",{
 userId:text("user_id").primaryKey(),timezone:text("timezone").notNull().default("UTC"),
 motivation:integer("motivation").notNull().default(1),updatedAt:text("updated_at").notNull()
});
