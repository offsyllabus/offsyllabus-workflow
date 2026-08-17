CREATE TABLE "activities" (
	"id" serial PRIMARY KEY,
	"action" text NOT NULL,
	"resource_id" integer,
	"resource_name" text NOT NULL,
	"user_name" text DEFAULT 'Abhishek',
	"details" text DEFAULT '',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "custom_categories" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL UNIQUE,
	"icon" text DEFAULT 'Folder',
	"color" text DEFAULT 'blue',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "resources" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL,
	"url" text NOT NULL,
	"category" text DEFAULT 'Other' NOT NULL,
	"description" text DEFAULT '',
	"person_responsible" text DEFAULT '',
	"project" text DEFAULT '',
	"deadline" text DEFAULT '',
	"tags" text DEFAULT '',
	"is_favorite" boolean DEFAULT false,
	"is_pinned" boolean DEFAULT false,
	"opened_count" integer DEFAULT 0,
	"last_opened_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "tasks" (
	"id" serial PRIMARY KEY,
	"title" text NOT NULL,
	"category" text DEFAULT 'General',
	"status" text DEFAULT 'todo',
	"priority" text DEFAULT 'medium',
	"due_date" text DEFAULT '',
	"assignee" text DEFAULT 'Abhishek',
	"resource_id" integer,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "upcoming_events" (
	"id" serial PRIMARY KEY,
	"title" text NOT NULL,
	"type" text DEFAULT 'general' NOT NULL,
	"date" text NOT NULL,
	"person" text DEFAULT '',
	"resource_id" integer,
	"link_url" text DEFAULT '',
	"description" text DEFAULT '',
	"created_at" timestamp DEFAULT now()
);
