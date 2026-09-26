import {sqliteTable,text,integer,index} from "drizzle-orm/sqlite-core";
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
