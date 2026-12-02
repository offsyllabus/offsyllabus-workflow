# OffSyllabus Command Center — Resource & Link Hub

A streamlined bookmark manager and team workspace built specifically for the **OffSyllabus** core team. It provides a central place to save, organize, search, and access every critical spreadsheet, document, course link, CRM portal, marketing campaign, and deadline.

---

## 🌟 Key Features

1. **Resource Hub & Bookmarks**:
   - Central directory for all external Google Sheets, Docs, Drive folders, Forms, CRM links, Notion boards, and portals.
   - Clean resource cards with instant `Open ↗` direct links opening in new browser tabs.
   - Live category tags (Google Sheets, Docs, Drive, Forms, Courses, Scholarships, Programs, Quests, Social Media, Content, Influencers, CRM, Website, Marketing, Suppliers, Other).
   - Instant filtering by Category, Project, Person Responsible, and ⭐ Favorites.

2. **Add / Edit Resource**:
   - Lightweight modal requiring only **Resource Name** and **URL**, with optional metadata: Category, Description, Person Responsible, Project, Deadline, Tags, ⭐ Favorite, and 📌 Quick Access pin.
   - Automatic category and icon detection based on pasted URLs.

3. **Universal Search Everything (`⌘K`)**:
   - Fast universal search across the entire workspace (Resources, Tasks, Deadlines, Scholarships, Content, and Team assignments).
   - Keyboard navigable with instant search feedback.

4. **Recently Used & Click Tracking**:
   - Automatically tracks when a resource is opened and records timestamps ("10 min ago", "1 hour ago", "Yesterday").
   - Dedicated "Recently Used" workspace view and dashboard widget.

5. **Quick Access & Favorites**:
   - 1-click ⭐ Favorites toggle to keep high-frequency resources pinned to the top.
   - Compact Quick Access dock on the dashboard for everyday destinations (CRM, Course Database, Scholarship Database, Content Calendar, Google Drive, Website Admin).

6. **Important Dates & Deadlines**:
   - Timeline aggregating scholarship deadlines, course syllabus launches, quest registrations, content publishing schedules, and team milestones.

7. **Today's Work & Action Items**:
   - Interactive task checklists linked to team projects and assignees.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, date-fns
- **Backend**: Netlify Functions (`/api/*`)
- **Database**: Netlify Database (Postgres) managed with Drizzle ORM (`drizzle-orm@beta`, `drizzle-kit@beta`)

---

## 🚀 Getting Started Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run local development server**:
   ```bash
   netlify dev --port 8889
   ```

3. **Open browser**:
   Navigate to `http://localhost:8889`

## Workspace maintenance update

Task search, assignee/date/status filters, editing, linked resources, three status options, completion progress and a copyable current task-status summary use existing tables. A refresh replaces destructive reset; demo seeding is disabled by default (only opt in on a disposable demo via WORKSPACE_DEMO_SEED=true). This is not an authentication change; do not store confidential data in a publicly reachable instance. No schema migration or new dependencies. Run `npm ci`, `npm test`, `npm run typecheck`, and `npm run build` in the application directory. Reports summarize current task status, not historical completion dates.
