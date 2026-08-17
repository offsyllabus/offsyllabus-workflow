# Agent Guidelines — OffSyllabus Command Center

## Project Overview
This repository contains the OffSyllabus Command Center and Resource Hub. It is built as a single-page application with React 19, TypeScript, and Vite, backed by Netlify Functions and Netlify Database (Postgres) via Drizzle ORM.

## Directory Structure
- `src/` — React frontend source code
  - `components/` — UI components (Navbar, Sidebar, DashboardView, ResourcesView, ResourceCard, AddResourceModal, ResourceDetailDrawer, UniversalSearchModal, UpcomingView, TeamTasksView, TeamView)
  - `services/api.ts` — Client-side API layer communicating with `/api/*`
  - `types/index.ts` — Type definitions for Resource, TaskItem, UpcomingItem, ActivityItem, CustomCategory
  - `utils/helpers.ts` — Utility functions for category badges, deadline calculations, URL auto-detection, and relative timestamps
  - `App.tsx` — Main application shell and state orchestrator
  - `main.tsx` — Application entry point
  - `index.css` — Global styles with Tailwind CSS and glassmorphic tokens
- `netlify/functions/api.ts` — Netlify Function handling all REST API endpoints (`/api/resources`, `/api/tasks`, `/api/upcoming`, `/api/activities`, `/api/search`, `/api/seed`)
- `db/` — Database configuration and Drizzle schema
  - `schema.ts` — Tables definition (`resources`, `tasks`, `upcoming_events`, `activities`, `custom_categories`)
  - `index.ts` — Drizzle client initialization using `drizzle-orm/netlify-db`
- `netlify/database/migrations/` — Generated SQL database migrations for Netlify Database

## Key Conventions & Architectural Decisions
1. **Netlify Database**: Uses `drizzle-orm@beta` and `drizzle-kit@beta` configured with `dialect: "postgresql"` and `out: "netlify/database/migrations"`. Migrations are applied automatically on deploy.
2. **External Link Behavior**: The app functions as a bookmark and link hub. External URLs are opened directly in new browser tabs (`target="_blank"`) while simultaneously triggering a timestamp update to record "Recently Used" statistics.
3. **Universal Search**: Fast search across multiple entities (Resources, Tasks, Deadlines, Content, Team Members) via `/api/search` with a modal trigger (`⌘K`).
4. **Resilient Data & Seeding**: The API function auto-seeds realistic OffSyllabus team bookmarks (Scholarship Database, Course Database, CRM, Content Calendar, Google Drive, Website Admin) on fresh database initialization.
