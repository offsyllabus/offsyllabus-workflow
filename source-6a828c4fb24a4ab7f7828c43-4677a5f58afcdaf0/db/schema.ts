import { pgTable, serial, text, timestamp, integer, boolean } from "drizzle-orm/pg-core";

export const resources = pgTable("resources", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  url: text("url").notNull(),
  category: text("category").notNull().default("Other"),
  description: text("description").default(""),
  personResponsible: text("person_responsible").default(""),
  project: text("project").default(""),
  deadline: text("deadline").default(""),
  tags: text("tags").default(""),
  isFavorite: boolean("is_favorite").default(false),
  isPinned: boolean("is_pinned").default(false),
  openedCount: integer("opened_count").default(0),
  lastOpenedAt: timestamp("last_opened_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").default("General"),
  status: text("status").default("todo"),
  priority: text("priority").default("medium"),
  dueDate: text("due_date").default(""),
  assignee: text("assignee").default("Abhishek"),
  resourceId: integer("resource_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const upcomingEvents = pgTable("upcoming_events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  type: text("type").notNull().default("general"),
  date: text("date").notNull(),
  person: text("person").default(""),
  resourceId: integer("resource_id"),
  linkUrl: text("link_url").default(""),
  description: text("description").default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  action: text("action").notNull(),
  resourceId: integer("resource_id"),
  resourceName: text("resource_name").notNull(),
  userName: text("user_name").default("Abhishek"),
  details: text("details").default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

export const customCategories = pgTable("custom_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  icon: text("icon").default("Folder"),
  color: text("color").default("blue"),
  createdAt: timestamp("created_at").defaultNow(),
});
