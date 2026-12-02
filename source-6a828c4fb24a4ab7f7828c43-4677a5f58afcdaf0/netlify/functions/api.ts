import type { Config, Context } from "@netlify/functions";
import { db } from "../../db/index.js";
import { resources, tasks, upcomingEvents, activities, customCategories } from "../../db/schema.js";
import { eq, desc, asc, like, ilike, or, and, sql } from "drizzle-orm";
import { isHttpUrl, taskPatch, isDateOnly } from "../../src/utils/workspace.js";

// Initial seed data for OffSyllabus team
const DEFAULT_RESOURCES = [
  {
    name: "Scholarship Database",
    url: "https://docs.google.com/spreadsheets/d/1ScholarshipDB2026OffSyllabus/edit",
    category: "Scholarships",
    description: "Main scholarship research, eligibility criteria, and applicant tracking sheet",
    personResponsible: "Abhishek",
    project: "Scholarships",
    deadline: "2026-08-20",
    tags: "scholarship, database, google sheet, grants, funding",
    isFavorite: true,
    isPinned: true,
    openedCount: 42,
    lastOpenedAt: new Date(Date.now() - 10 * 60 * 1000), // 10 mins ago
  },
  {
    name: "Course Database & Curriculum",
    url: "https://docs.google.com/spreadsheets/d/1CoursesMaster2026OffSyllabus/edit",
    category: "Courses",
    description: "Central repository of all live courses, modules, mentor assignments, and syllabus drafts",
    personResponsible: "Priya",
    project: "Courses",
    deadline: "2026-08-20",
    tags: "courses, curriculum, syllabus, mentors, live-sessions",
    isFavorite: true,
    isPinned: true,
    openedCount: 38,
    lastOpenedAt: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
  },
  {
    name: "Main CRM & Student Admissions",
    url: "https://app.hubspot.com/contacts/offsyllabus/dashboard",
    category: "CRM",
    description: "High-intent lead pipeline, enrollment statuses, student communication history",
    personResponsible: "Abhishek",
    project: "Admissions",
    deadline: "2026-08-19",
    tags: "crm, sales, admissions, leads, students",
    isFavorite: true,
    isPinned: true,
    openedCount: 56,
    lastOpenedAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
  },
  {
    name: "Content Calendar & Production",
    url: "https://docs.google.com/spreadsheets/d/1ContentCal2026OffSyllabus/edit",
    category: "Content",
    description: "Daily Reels, Carousel scripts, YouTube breakdowns, and newsletter queue",
    personResponsible: "Sneha",
    project: "Social Media",
    deadline: "2026-08-22",
    tags: "content, calendar, instagram, youtube, reels, copywriting",
    isFavorite: true,
    isPinned: true,
    openedCount: 29,
    lastOpenedAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
  },
  {
    name: "OffSyllabus Team Google Drive",
    url: "https://drive.google.com/drive/folders/1OffSyllabusMasterRoot2026",
    category: "Google Drive",
    description: "Root master folder containing brand assets, recordings, legal agreements, and templates",
    personResponsible: "Abhishek",
    project: "Company Master",
    deadline: "",
    tags: "drive, assets, media, contracts, recordings",
    isFavorite: true,
    isPinned: true,
    openedCount: 65,
    lastOpenedAt: new Date(Date.now() - 26 * 60 * 60 * 1000), // Yesterday
  },
  {
    name: "Website Admin & CMS",
    url: "https://offsyllabus.org/admin/console",
    category: "Website",
    description: "Landing page editor, blog CMS, feature flags, and quest registration portal",
    personResponsible: "Dev",
    project: "Website",
    deadline: "2026-08-28",
    tags: "website, cms, portal, staging, frontend",
    isFavorite: true,
    isPinned: true,
    openedCount: 31,
    lastOpenedAt: new Date(Date.now() - 28 * 60 * 60 * 1000), // Yesterday
  },
  {
    name: "Quest Registration Sheet & Form Results",
    url: "https://docs.google.com/spreadsheets/d/1QuestRegistrations2026/edit",
    category: "Quests",
    description: "Live applicant responses for August Sprint: Building Real-World Systems",
    personResponsible: "Rohan",
    project: "Quests",
    deadline: "2026-08-25",
    tags: "quest, hackathon, registrations, sprint, submissions",
    isFavorite: false,
    isPinned: false,
    openedCount: 19,
    lastOpenedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
  },
  {
    name: "Instagram Launch Campaign Deck",
    url: "https://docs.google.com/presentation/d/1InstaLaunchDeckOffSyllabus/edit",
    category: "Marketing",
    description: "Visual moodboards, influencer collaboration hooks, and viral hook formulas",
    personResponsible: "Sneha",
    project: "Marketing",
    deadline: "2026-08-22",
    tags: "campaign, marketing, slides, presentation, influencer",
    isFavorite: false,
    isPinned: false,
    openedCount: 14,
    lastOpenedAt: new Date(Date.now() - 50 * 60 * 60 * 1000),
  },
  {
    name: "Tier-1 Tech Influencer Outreach Sheet",
    url: "https://docs.google.com/spreadsheets/d/1InfluencerOutreach2026/edit",
    category: "Influencers",
    description: "List of 120 tech YouTubers & LinkedIn creators with pricing, outreach status & reply rates",
    personResponsible: "Sneha",
    project: "Influencers",
    deadline: "2026-08-23",
    tags: "influencers, creators, youtube, sponsorship, outreach",
    isFavorite: false,
    isPinned: false,
    openedCount: 11,
    lastOpenedAt: new Date(Date.now() - 72 * 60 * 60 * 1000),
  },
  {
    name: "Global Fellowship & Programs Matrix",
    url: "https://docs.google.com/document/d/1ProgramsMatrixOffSyllabus/edit",
    category: "Programs",
    description: "Eligibility, stipend details, and mentorship breakdown for Tier-1 student programs",
    personResponsible: "Abhishek",
    project: "Programs",
    deadline: "2026-09-01",
    tags: "fellowship, programs, documentation, google doc",
    isFavorite: false,
    isPinned: false,
    openedCount: 8,
    lastOpenedAt: new Date(Date.now() - 96 * 60 * 60 * 1000),
  },
  {
    name: "Equipment & Merch Suppliers Directory",
    url: "https://docs.google.com/spreadsheets/d/1MerchSuppliers2026/edit",
    category: "Suppliers",
    description: "Swag vendors, printing rates, kit fulfillment timelines, and shipping invoices",
    personResponsible: "Rohan",
    project: "Operations",
    deadline: "2026-09-05",
    tags: "suppliers, merch, logistics, invoices, vendors",
    isFavorite: false,
    isPinned: false,
    openedCount: 6,
    lastOpenedAt: new Date(Date.now() - 120 * 60 * 60 * 1000),
  },
  {
    name: "Master Student Feedback Form",
    url: "https://docs.google.com/forms/d/1StudentFeedbackFormMaster/edit",
    category: "Google Forms",
    description: "Post-workshop feedback questionnaire with NPS rating & testimonial collection",
    personResponsible: "Priya",
    project: "Courses",
    deadline: "2026-08-30",
    tags: "feedback, nps, survey, google forms, testimonials",
    isFavorite: false,
    isPinned: false,
    openedCount: 15,
    lastOpenedAt: new Date(Date.now() - 80 * 60 * 60 * 1000),
  }
];

const DEFAULT_TASKS = [
  {
    title: "Add 30 new global tech scholarships to database",
    category: "Scholarships",
    status: "in_progress",
    priority: "urgent",
    dueDate: "2026-08-18",
    assignee: "Abhishek",
  },
  {
    title: "Review & finalize Module 3 Python for AI syllabus",
    category: "Courses",
    status: "todo",
    priority: "high",
    dueDate: "2026-08-20",
    assignee: "Priya",
  },
  {
    title: "Publish Instagram teaser reel for August Quest",
    category: "Content",
    status: "todo",
    priority: "high",
    dueDate: "2026-08-22",
    assignee: "Sneha",
  },
  {
    title: "Close early-bird quest registrations & email cohort",
    category: "Quests",
    status: "todo",
    priority: "urgent",
    dueDate: "2026-08-25",
    assignee: "Rohan",
  },
  {
    title: "Follow up with top 10 scholarship shortlisted applicants",
    category: "CRM",
    status: "todo",
    priority: "medium",
    dueDate: "2026-08-19",
    assignee: "Abhishek",
  },
  {
    title: "Deploy speed optimizations to scholarship search portal",
    category: "Website",
    status: "completed",
    priority: "medium",
    dueDate: "2026-08-16",
    assignee: "Dev",
  }
];

const DEFAULT_UPCOMING = [
  {
    title: "XYZ Global STEM Scholarship Deadline",
    type: "scholarship",
    date: "2026-08-18",
    person: "Abhishek",
    linkUrl: "https://docs.google.com/spreadsheets/d/1ScholarshipDB2026OffSyllabus/edit",
    description: "$10,000 grant application window closes at 11:59 PM EST"
  },
  {
    title: "Course Database & Curriculum Update",
    type: "course",
    date: "2026-08-20",
    person: "Priya",
    linkUrl: "https://docs.google.com/spreadsheets/d/1CoursesMaster2026OffSyllabus/edit",
    description: "Publish finalized syllabus for Cohort 4 to mentor dashboard"
  },
  {
    title: "Instagram Campaign Launch: 'Why College is Not Enough'",
    type: "content",
    date: "2026-08-22",
    person: "Sneha",
    linkUrl: "https://docs.google.com/spreadsheets/d/1ContentCal2026OffSyllabus/edit",
    description: "3 viral reels scheduled with influencer cross-posts"
  },
  {
    title: "Quest Registration Closes (Sprint 04)",
    type: "quest",
    date: "2026-08-25",
    person: "Rohan",
    linkUrl: "https://docs.google.com/spreadsheets/d/1QuestRegistrations2026/edit",
    description: "Maximum 150 team spots allocated on first-come basis"
  },
  {
    title: "Website Admin & Staging Feature Freeze",
    type: "website",
    date: "2026-08-28",
    person: "Dev",
    linkUrl: "https://offsyllabus.org/admin/console",
    description: "Lock master branch before heavy traffic during launch"
  },
  {
    title: "Global Fellowship Matrix Round 1 Review",
    type: "programs",
    date: "2026-09-01",
    person: "Abhishek",
    linkUrl: "https://docs.google.com/document/d/1ProgramsMatrixOffSyllabus/edit",
    description: "Select 25 candidates for initial mock interviews"
  }
];

const DEFAULT_ACTIVITIES = [
  {
    action: "opened",
    resourceId: 1,
    resourceName: "Scholarship Database",
    userName: "Abhishek",
    details: "Viewed scholarship spreadsheet",
  },
  {
    action: "opened",
    resourceId: 2,
    resourceName: "Course Database & Curriculum",
    userName: "Priya",
    details: "Checked mentor schedules",
  },
  {
    action: "opened",
    resourceId: 3,
    resourceName: "Main CRM & Student Admissions",
    userName: "Abhishek",
    details: "Updated 4 applicant records",
  },
  {
    action: "updated",
    resourceId: 4,
    resourceName: "Content Calendar & Production",
    userName: "Sneha",
    details: "Added 2 new reel hooks",
  },
  {
    action: "opened",
    resourceId: 5,
    resourceName: "OffSyllabus Team Google Drive",
    userName: "Dev",
    details: "Accessed design assets folder",
  }
];

// Helper to seed data if database is fresh
let isSeeded = false;
async function ensureSeeded() {
  if (isSeeded) return;
  try {
    const existing = await db.select().from(resources).limit(1);
    if (existing.length === 0) {
      // Insert default resources
      for (const res of DEFAULT_RESOURCES) {
        await db.insert(resources).values(res);
      }
      // Insert default tasks
      for (const t of DEFAULT_TASKS) {
        await db.insert(tasks).values(t);
      }
      // Insert default upcoming
      for (const u of DEFAULT_UPCOMING) {
        await db.insert(upcomingEvents).values(u);
      }
      // Insert default activities
      for (const a of DEFAULT_ACTIVITIES) {
        await db.insert(activities).values(a);
      }
    }
    isSeeded = true;
  } catch (err) {
    console.error("Database seed check failed (might be in mock/first run):", err);
  }
}

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  const pathname = url.pathname;
  const method = req.method;

  // Set CORS headers
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex",
  };

  if (method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }

  try {
    // Demo seeding is opt-in, never automatic for a live workspace.
    if (process.env.WORKSPACE_DEMO_SEED === 'true') await ensureSeeded();

    // Health check
    if (pathname === "/api/health" || pathname === "/api/health/") {
      return new Response(JSON.stringify({ status: "ok", timestamp: new Date().toISOString() }), {
        status: 200,
        headers,
      });
    }

    // Destructive resets are intentionally disabled.
    if (pathname === "/api/seed" || pathname === "/api/seed/") {
      return new Response(JSON.stringify({ error: "Workspace reset is disabled" }), { status: 410, headers });
    }

    // -------------------------------------------------------------
    // RESOURCES API
    // -------------------------------------------------------------
    if (pathname === "/api/resources" || pathname === "/api/resources/") {
      if (method === "GET") {
        const q = url.searchParams.get("search")?.toLowerCase().trim();
        const category = url.searchParams.get("category");
        const project = url.searchParams.get("project");
        const person = url.searchParams.get("person");
        const favoriteOnly = url.searchParams.get("favorite") === "true";
        const pinnedOnly = url.searchParams.get("pinned") === "true";
        const sortBy = url.searchParams.get("sort") || "recently_used"; // 'recently_used', 'recently_added', 'name_asc', 'deadline'

        let allResources = await db.select().from(resources);

        // Filter in memory or query
        if (q) {
          allResources = allResources.filter(r => 
            (r.name && r.name.toLowerCase().includes(q)) ||
            (r.description && r.description.toLowerCase().includes(q)) ||
            (r.category && r.category.toLowerCase().includes(q)) ||
            (r.project && r.project.toLowerCase().includes(q)) ||
            (r.tags && r.tags.toLowerCase().includes(q)) ||
            (r.personResponsible && r.personResponsible.toLowerCase().includes(q)) ||
            (r.url && r.url.toLowerCase().includes(q))
          );
        }

        if (category && category !== "all") {
          allResources = allResources.filter(r => r.category.toLowerCase() === category.toLowerCase());
        }

        if (project && project !== "all") {
          allResources = allResources.filter(r => r.project?.toLowerCase() === project.toLowerCase());
        }

        if (person && person !== "all") {
          allResources = allResources.filter(r => r.personResponsible?.toLowerCase() === person.toLowerCase());
        }

        if (favoriteOnly) {
          allResources = allResources.filter(r => r.isFavorite === true);
        }

        if (pinnedOnly) {
          allResources = allResources.filter(r => r.isPinned === true);
        }

        // Sort
        allResources.sort((a, b) => {
          if (sortBy === "recently_used") {
            const timeA = a.lastOpenedAt ? new Date(a.lastOpenedAt).getTime() : 0;
            const timeB = b.lastOpenedAt ? new Date(b.lastOpenedAt).getTime() : 0;
            if (timeB !== timeA) return timeB - timeA;
            return (b.openedCount || 0) - (a.openedCount || 0);
          } else if (sortBy === "recently_added") {
            const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return timeB - timeA;
          } else if (sortBy === "name_asc") {
            return a.name.localeCompare(b.name);
          } else if (sortBy === "deadline") {
            if (!a.deadline) return 1;
            if (!b.deadline) return -1;
            return a.deadline.localeCompare(b.deadline);
          }
          return 0;
        });

        return new Response(JSON.stringify(allResources), { status: 200, headers });
      }

      if (method === "POST") {
        const body = await req.json();
        if (typeof body.name !== "string" || !body.name.trim() || !isHttpUrl(body.url)) {
          return new Response(JSON.stringify({ error: "Resource name and a valid HTTP(S) URL are required" }), {
            status: 400,
            headers,
          });
        }

        const [newRes] = await db.insert(resources).values({
          name: body.name.trim(),
          url: body.url.trim(),
          category: body.category || "Other",
          description: body.description || "",
          personResponsible: body.personResponsible || "",
          project: body.project || "",
          deadline: body.deadline || "",
          tags: body.tags || "",
          isFavorite: Boolean(body.isFavorite),
          isPinned: Boolean(body.isPinned),
          openedCount: 0,
          lastOpenedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        }).returning();

        // Also record activity
        await db.insert(activities).values({
          action: "created",
          resourceId: newRes.id,
          resourceName: newRes.name,
          userName: body.personResponsible || "Team Member",
          details: `Created new resource in ${newRes.category}`,
        });

        // If deadline is given, optionally add to upcoming events
        if (body.deadline) {
          await db.insert(upcomingEvents).values({
            title: `${newRes.name} Deadline`,
            type: newRes.category?.toLowerCase().includes("scholarship") ? "scholarship" :
                  newRes.category?.toLowerCase().includes("course") ? "course" :
                  newRes.category?.toLowerCase().includes("quest") ? "quest" :
                  newRes.category?.toLowerCase().includes("content") ? "content" : "resource",
            date: body.deadline,
            person: newRes.personResponsible || "",
            resourceId: newRes.id,
            linkUrl: newRes.url,
            description: newRes.description || `Deadline for ${newRes.name}`,
          });
        }

        return new Response(JSON.stringify(newRes), { status: 201, headers });
      }
    }

    // Specific resource operations
    const resourceMatch = pathname.match(/^\/api\/resources\/(\d+)(?:\/(.*))?$/);
    if (resourceMatch) {
      const id = parseInt(resourceMatch[1], 10);
      const subAction = resourceMatch[2];

      if (subAction === "open" && method === "POST") {
        const body = await req.json().catch(() => ({}));
        const userName = body.userName || "Abhishek";

        const existing = await db.select().from(resources).where(eq(resources.id, id)).limit(1);
        if (existing.length === 0) {
          return new Response(JSON.stringify({ error: "Resource not found" }), { status: 404, headers });
        }

        const current = existing[0];
        const newCount = (current.openedCount || 0) + 1;
        const now = new Date();

        const [updated] = await db.update(resources)
          .set({
            openedCount: newCount,
            lastOpenedAt: now,
            updatedAt: now,
          })
          .where(eq(resources.id, id))
          .returning();

        // Record activity
        await db.insert(activities).values({
          action: "opened",
          resourceId: id,
          resourceName: current.name,
          userName: userName,
          details: `Opened link (${newCount} total views)`,
        });

        return new Response(JSON.stringify(updated), { status: 200, headers });
      }

      if (subAction === "toggle-favorite" && method === "POST") {
        const existing = await db.select().from(resources).where(eq(resources.id, id)).limit(1);
        if (existing.length === 0) {
          return new Response(JSON.stringify({ error: "Resource not found" }), { status: 404, headers });
        }

        const current = existing[0];
        const [updated] = await db.update(resources)
          .set({
            isFavorite: !current.isFavorite,
            updatedAt: new Date(),
          })
          .where(eq(resources.id, id))
          .returning();

        return new Response(JSON.stringify(updated), { status: 200, headers });
      }

      if (subAction === "toggle-pinned" && method === "POST") {
        const existing = await db.select().from(resources).where(eq(resources.id, id)).limit(1);
        if (existing.length === 0) {
          return new Response(JSON.stringify({ error: "Resource not found" }), { status: 404, headers });
        }

        const current = existing[0];
        const [updated] = await db.update(resources)
          .set({
            isPinned: !current.isPinned,
            updatedAt: new Date(),
          })
          .where(eq(resources.id, id))
          .returning();

        return new Response(JSON.stringify(updated), { status: 200, headers });
      }

      if (!subAction) {
        if (method === "GET") {
          const res = await db.select().from(resources).where(eq(resources.id, id)).limit(1);
          if (res.length === 0) {
            return new Response(JSON.stringify({ error: "Resource not found" }), { status: 404, headers });
          }
          const relatedActivities = await db.select().from(activities).where(eq(activities.resourceId, id)).orderBy(desc(activities.createdAt)).limit(10);
          return new Response(JSON.stringify({ resource: res[0], activities: relatedActivities }), { status: 200, headers });
        }

        if (method === "PUT") {
          const body = await req.json();
          if ((body.name !== undefined && (typeof body.name !== "string" || !body.name.trim())) || (body.url !== undefined && !isHttpUrl(body.url))) {
            return new Response(JSON.stringify({ error: "Invalid resource name or URL" }), { status: 400, headers });
          }
          const [updated] = await db.update(resources)
            .set({
              name: body.name,
              url: body.url,
              category: body.category,
              description: body.description,
              personResponsible: body.personResponsible,
              project: body.project,
              deadline: body.deadline,
              tags: body.tags,
              isFavorite: body.isFavorite,
              isPinned: body.isPinned,
              updatedAt: new Date(),
            })
            .where(eq(resources.id, id))
            .returning();

          if (!updated) return new Response(JSON.stringify({ error: "Resource not found" }), { status: 404, headers });
          await db.insert(activities).values({
            action: "updated",
            resourceId: id,
            resourceName: updated.name,
            userName: body.personResponsible || "Team Member",
            details: "Updated resource details",
          });

          return new Response(JSON.stringify(updated), { status: 200, headers });
        }

        if (method === "DELETE") {
          const existing = await db.select().from(resources).where(eq(resources.id, id)).limit(1);
          if (existing.length > 0) {
            await db.delete(resources).where(eq(resources.id, id));
            await db.insert(activities).values({
              action: "deleted",
              resourceId: id,
              resourceName: existing[0].name,
              userName: "Abhishek",
              details: "Deleted resource",
            });
          }
          return new Response(JSON.stringify({ success: true }), { status: 200, headers });
        }
      }
    }

    // -------------------------------------------------------------
    // UNIVERSAL SEARCH EVERYTHING API (/api/search)
    // -------------------------------------------------------------
    if (pathname === "/api/search" && method === "GET") {
      const q = (url.searchParams.get("q") || "").toLowerCase().trim();

      const allResources = await db.select().from(resources);
      const allTasks = await db.select().from(tasks);
      const allUpcoming = await db.select().from(upcomingEvents);

      if (!q) {
        return new Response(JSON.stringify({
          resources: allResources.slice(0, 5),
          tasks: allTasks.slice(0, 5),
          upcoming: allUpcoming.slice(0, 5),
          categories: []
        }), { status: 200, headers });
      }

      const matchedResources = allResources.filter(r => 
        (r.name && r.name.toLowerCase().includes(q)) ||
        (r.description && r.description.toLowerCase().includes(q)) ||
        (r.category && r.category.toLowerCase().includes(q)) ||
        (r.project && r.project.toLowerCase().includes(q)) ||
        (r.tags && r.tags.toLowerCase().includes(q)) ||
        (r.personResponsible && r.personResponsible.toLowerCase().includes(q)) ||
        (r.url && r.url.toLowerCase().includes(q))
      );

      const matchedTasks = allTasks.filter(t => 
        (t.title && t.title.toLowerCase().includes(q)) ||
        (t.category && t.category.toLowerCase().includes(q)) ||
        (t.assignee && t.assignee.toLowerCase().includes(q))
      );

      const matchedUpcoming = allUpcoming.filter(u => 
        (u.title && u.title.toLowerCase().includes(q)) ||
        (u.type && u.type.toLowerCase().includes(q)) ||
        (u.person && u.person.toLowerCase().includes(q)) ||
        (u.description && u.description.toLowerCase().includes(q))
      );

      return new Response(JSON.stringify({
        query: q,
        resources: matchedResources,
        tasks: matchedTasks,
        upcoming: matchedUpcoming,
        total: matchedResources.length + matchedTasks.length + matchedUpcoming.length,
      }), { status: 200, headers });
    }

    // -------------------------------------------------------------
    // TASKS API
    // -------------------------------------------------------------
    if (pathname === "/api/tasks" || pathname === "/api/tasks/") {
      if (method === "GET") {
        const allTasks = await db.select().from(tasks).orderBy(desc(tasks.createdAt));
        return new Response(JSON.stringify(allTasks), { status: 200, headers });
      }

      if (method === "POST") {
        const body = await req.json();
        const patch = taskPatch(body, true);
        if (!patch) return new Response(JSON.stringify({ error: "Invalid task details" }), { status: 400, headers });
        const [newTask] = await db.insert(tasks).values({ ...patch, title: patch.title! }).returning();

        return new Response(JSON.stringify(newTask), { status: 201, headers });
      }
    }

    const taskMatch = pathname.match(/^\/api\/tasks\/(\d+)$/);
    if (taskMatch) {
      const id = parseInt(taskMatch[1], 10);
      if (method === "PUT") {
        const body = await req.json();
        const patch = taskPatch(body);
        if (!patch) return new Response(JSON.stringify({ error: "Invalid task details" }), { status: 400, headers });
        const [updated] = await db.update(tasks).set(patch).where(eq(tasks.id, id)).returning();
        if (!updated) return new Response(JSON.stringify({ error: "Task not found" }), { status: 404, headers });
        return new Response(JSON.stringify(updated), { status: 200, headers });
      }
      if (method === "DELETE") {
        await db.delete(tasks).where(eq(tasks.id, id));
        return new Response(JSON.stringify({ success: true }), { status: 200, headers });
      }
    }

    // -------------------------------------------------------------
    // UPCOMING EVENTS & DATES API
    // -------------------------------------------------------------
    if (pathname === "/api/upcoming" || pathname === "/api/upcoming/") {
      if (method === "GET") {
        const events = await db.select().from(upcomingEvents).orderBy(asc(upcomingEvents.date));
        return new Response(JSON.stringify(events), { status: 200, headers });
      }

      if (method === "POST") {
        const body = await req.json();
        if (typeof body.title !== "string" || !body.title.trim() || !isDateOnly(body.date) || (body.linkUrl && !isHttpUrl(body.linkUrl))) {
          return new Response(JSON.stringify({ error: "A title, valid date and HTTP(S) link (if supplied) are required" }), { status: 400, headers });
        }
        const [newEvent] = await db.insert(upcomingEvents).values({
          title: body.title,
          type: body.type || "general",
          date: body.date,
          person: body.person || "",
          resourceId: body.resourceId || null,
          linkUrl: body.linkUrl || "",
          description: body.description || "",
        }).returning();

        return new Response(JSON.stringify(newEvent), { status: 201, headers });
      }
    }

    const upcomingMatch = pathname.match(/^\/api\/upcoming\/(\d+)$/);
    if (upcomingMatch && method === "DELETE") {
      const id = parseInt(upcomingMatch[1], 10);
      await db.delete(upcomingEvents).where(eq(upcomingEvents.id, id));
      return new Response(JSON.stringify({ success: true }), { status: 200, headers });
    }

    // -------------------------------------------------------------
    // RECENT ACTIVITIES API
    // -------------------------------------------------------------
    if (pathname === "/api/activities" || pathname === "/api/activities/") {
      if (method === "GET") {
        const list = await db.select().from(activities).orderBy(desc(activities.createdAt)).limit(20);
        return new Response(JSON.stringify(list), { status: 200, headers });
      }
    }

    // -------------------------------------------------------------
    // CUSTOM CATEGORIES API
    // -------------------------------------------------------------
    if (pathname === "/api/categories" || pathname === "/api/categories/") {
      if (method === "GET") {
        const custom = await db.select().from(customCategories);
        return new Response(JSON.stringify(custom), { status: 200, headers });
      }

      if (method === "POST") {
        const body = await req.json();
        if (!body.name) {
          return new Response(JSON.stringify({ error: "Category name is required" }), { status: 400, headers });
        }
        const [cat] = await db.insert(customCategories).values({
          name: body.name.trim(),
          icon: body.icon || "Folder",
          color: body.color || "blue",
        }).returning();

        return new Response(JSON.stringify(cat), { status: 201, headers });
      }
    }

    // Fallback 404
    return new Response(JSON.stringify({ error: "Endpoint not found" }), { status: 404, headers });

  } catch (error: any) {
    console.error("API error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers,
    });
  }
};

export const config: Config = {
  path: "/api/*",
};
