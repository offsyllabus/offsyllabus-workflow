import React, { useState, useEffect, useCallback } from "react";
import { isHttpUrl } from "./utils/workspace";
import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";
import { DashboardView } from "./components/DashboardView";
import { ResourcesView } from "./components/ResourcesView";
import { UpcomingView } from "./components/UpcomingView";
import { TeamTasksView } from "./components/TeamTasksView";
import { TeamView } from "./components/TeamView";
import { AddResourceModal } from "./components/AddResourceModal";
import { ResourceDetailDrawer } from "./components/ResourceDetailDrawer";
import { UniversalSearchModal } from "./components/UniversalSearchModal";
import {
  Resource,
  TaskItem,
  UpcomingItem,
  ActivityItem,
  CustomCategory,
  ActiveNavSection
} from "./types";
import {
  fetchResources,
  createResource,
  updateResource,
  deleteResource,
  openResource,
  toggleFavorite,
  togglePinned,
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
  fetchUpcoming,
  createUpcoming,
  fetchActivities,
  fetchCustomCategories
} from "./services/api";

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState("Abhishek");
  const [activeSection, setActiveSection] = useState<ActiveNavSection>("dashboard");

  // Data state
  const [resources, setResources] = useState<Resource[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [upcoming, setUpcoming] = useState<UpcomingItem[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [customCategories, setCustomCategories] = useState<CustomCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Modals & Drawers state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Load all initial data
  const loadAllData = useCallback(async () => {
    try {
      setIsLoading(true);
      setLoadError("");
      const [resList, taskList, upcomingList, actList, catList] = await Promise.all([
        fetchResources(),
        fetchTasks(),
        fetchUpcoming(),
        fetchActivities(),
        fetchCustomCategories(),
      ]);

      setResources(resList);
      setTasks(taskList);
      setUpcoming(upcomingList);
      setActivities(actList);
      setCustomCategories(catList);
    } catch (err) {
      console.error("Error loading application data:", err);
      setLoadError("Could not refresh workspace data. Previous data has been kept. Try refreshing again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Global Keyboard shortcuts (⌘K for search, N for new resource, Esc for close)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchModalOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsAddModalOpen(false);
        setSelectedResource(null);
        setIsSearchModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Action: Open Resource link in new tab and record usage timestamp
  const handleOpenResource = async (resource: Resource) => {
    // 1. Open destination URL in a new browser tab
    if (!isHttpUrl(resource.url)) { showToast("Invalid resource URL"); return; }
    window.open(resource.url, "_blank", "noopener,noreferrer");

    // 2. Optimistic local update
    const now = new Date().toISOString();
    setResources((prev) =>
      prev.map((r) =>
        r.id === resource.id
          ? { ...r, openedCount: (r.openedCount || 0) + 1, lastOpenedAt: now }
          : r
      )
    );

    // 3. Log activity locally
    setActivities((prev) => [
      {
        id: Date.now(),
        action: "opened",
        resourceId: resource.id,
        resourceName: resource.name,
        userName: currentUser,
        details: `Opened link`,
        createdAt: now,
      },
      ...prev,
    ]);

    // 4. Record to backend API
    try {
      await openResource(resource.id, currentUser);
    } catch (err) {
      console.warn("Could not sync open event to server:", err);
    }
  };

  // Action: Save Resource (Create or Update)
  const handleSaveResource = async (data: Partial<Resource>) => {
    if (editingResource) {
      const updated = await updateResource(editingResource.id, data);
      setResources((prev) =>
        prev.map((r) => (r.id === editingResource.id ? updated : r))
      );
      if (selectedResource?.id === editingResource.id) {
        setSelectedResource(updated);
      }
      showToast(`Updated "${updated.name}"`);
    } else {
      const created = await createResource(data);
      setResources((prev) => [created, ...prev]);
      showToast(`Added "${created.name}" to resources`);
    }
    setEditingResource(null);
    loadAllData();
  };

  // Action: Delete Resource
  const handleDeleteResource = async (id: number) => {
    try {
      await deleteResource(id);
      setResources((prev) => prev.filter((r) => r.id !== id));
      if (selectedResource?.id === id) setSelectedResource(null);
      showToast("Resource deleted");
    } catch (err: any) {
      showToast(err.message || "Failed to delete resource");
    }
  };

  // Action: Toggle Favorite ⭐
  const handleToggleFavorite = async (id: number) => {
    // Optimistic toggle
    setResources((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isFavorite: !r.isFavorite } : r))
    );
    try {
      const updated = await toggleFavorite(id);
      setResources((prev) =>
        prev.map((r) => (r.id === id ? updated : r))
      );
      if (selectedResource?.id === id) {
        setSelectedResource(updated);
      }
    } catch (err) {
      // rollback
      loadAllData();
    }
  };

  // Action: Toggle Pinned to Quick Access 📌
  const handleTogglePinned = async (id: number) => {
    setResources((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isPinned: !r.isPinned } : r))
    );
    try {
      const updated = await togglePinned(id);
      setResources((prev) =>
        prev.map((r) => (r.id === id ? updated : r))
      );
      if (selectedResource?.id === id) {
        setSelectedResource(updated);
      }
      showToast(updated.isPinned ? "Pinned to Quick Access" : "Unpinned from Quick Access");
    } catch (err) {
      loadAllData();
    }
  };

  // Action: Toggle Task status
  const handleToggleTaskStatus = async (taskId: number, newStatus: "todo" | "in_progress" | "completed") => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );
    try {
      await updateTask(taskId, { status: newStatus });
    } catch {
      loadAllData();
    }
  };

  // Action: Add Task
  const handleAddTask = async (taskData: Partial<TaskItem>) => {
    const created = await createTask(taskData);
    setTasks((prev) => [created, ...prev]);
    showToast("New task created");
  };

  // Action: Add Upcoming Date
  const handleAddUpcoming = async (itemData: Partial<UpcomingItem>) => {
    const created = await createUpcoming(itemData);
    setUpcoming((prev) => [...prev, created]);
    showToast("Important date added to timeline");
  };

  // Helper to map department / category sections from sidebar
  const getCategoryFilterForSection = (sec: ActiveNavSection): string | undefined => {
    switch (sec) {
      case "crm": return "CRM";
      case "courses": return "Courses";
      case "scholarships": return "Scholarships";
      case "programs": return "Programs";
      case "quests": return "Quests";
      case "social_media": return "Social Media";
      case "content": return "Content";
      case "influencers": return "Influencers";
      case "leads": return "CRM";
      case "website": return "Website";
      case "marketing": return "Marketing";
      case "suppliers": return "Suppliers";
      default: return undefined;
    }
  };

  const currentCategoryFilter = getCategoryFilterForSection(activeSection);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        currentUser={currentUser}
        onSelectUser={setCurrentUser}
        onOpenAddModal={() => {
          setEditingResource(null);
          setIsAddModalOpen(true);
        }}
        onOpenSearchModal={() => setIsSearchModalOpen(true)}
        onRefresh={loadAllData}
        isRefreshing={isLoading}
        totalResourcesCount={resources.length}
      />

      {/* Main App Layout: Sidebar + View Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Navigation */}
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          favoritesCount={resources.filter((r) => r.isFavorite).length}
          totalResourcesCount={resources.length}
          upcomingCount={upcoming.length}
        />

        {/* Dynamic Workspace Main View */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {loadError && <div role="alert" className="mb-4 rounded-xl border border-rose-500/40 p-3 text-rose-300">{loadError} <button className="underline" onClick={loadAllData}>Retry</button></div>}
            {isLoading && <p role="status" className="mb-3 text-xs text-slate-400">Refreshing workspace…</p>}
            {/* 1. Dashboard View */}
            {activeSection === "dashboard" && (
              <DashboardView
                currentUser={currentUser}
                resources={resources}
                tasks={tasks}
                upcoming={upcoming}
                activities={activities}
                onOpenResource={handleOpenResource}
                onSelectResource={setSelectedResource}
                onToggleTask={handleToggleTaskStatus}
                onOpenAddResource={() => {
                  setEditingResource(null);
                  setIsAddModalOpen(true);
                }}
                onNavigateToSection={setActiveSection}
              />
            )}

            {/* 2. All Resources & Category/Workspace Views */}
            {(activeSection === "resources" ||
              activeSection === "favorites" ||
              activeSection === "recently_used" ||
              Boolean(currentCategoryFilter)) && (
              <ResourcesView
                resources={
                  activeSection === "favorites"
                    ? resources.filter((r) => r.isFavorite)
                    : activeSection === "recently_used"
                    ? resources
                        .filter((r) => r.lastOpenedAt)
                        .sort(
                          (a, b) =>
                            new Date(b.lastOpenedAt!).getTime() -
                            new Date(a.lastOpenedAt!).getTime()
                        )
                    : resources
                }
                onOpenResource={handleOpenResource}
                onSelectResource={setSelectedResource}
                onToggleFavorite={handleToggleFavorite}
                onTogglePinned={handleTogglePinned}
                onEditResource={(res) => {
                  setEditingResource(res);
                  setIsAddModalOpen(true);
                }}
                onDeleteResource={handleDeleteResource}
                onOpenAddModal={() => {
                  setEditingResource(null);
                  setIsAddModalOpen(true);
                }}
                initialCategory={currentCategoryFilter}
              />
            )}

            {/* 3. Upcoming Dates & Deadlines View */}
            {activeSection === "upcoming" && (
              <UpcomingView
                upcoming={upcoming}
                resources={resources}
                onAddUpcoming={handleAddUpcoming}
                onOpenResource={handleOpenResource}
              />
            )}

            {/* 4. Team Tasks View */}
            {activeSection === "tasks" && (
              <TeamTasksView
                currentUser={currentUser}
                tasks={tasks}
                resources={resources}
                onAddTask={handleAddTask}
                onUpdateTask={async (id, data) => {
                  const updated = await updateTask(id, data);
                  setTasks(prev => prev.map(t => t.id === id ? updated : t));
                }}
                onDeleteTask={async (id) => {
                  await deleteTask(id);
                  setTasks(prev => prev.filter(t => t.id !== id));
                }}
              />
            )}

            {/* 5. Team Directory View */}
            {activeSection === "team" && (
              <TeamView
                resources={resources}
                tasks={tasks}
                upcoming={upcoming}
                onOpenResource={handleOpenResource}
                onSelectResource={setSelectedResource}
              />
            )}
          </div>
        </main>
      </div>

      {/* ──────────────────────────────
          MODALS & SLIDEOVERS
      ────────────────────────────── */}
      {/* Add / Edit Resource Modal */}
      <AddResourceModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingResource(null);
        }}
        onSave={handleSaveResource}
        editingResource={editingResource}
        customCategories={customCategories.map((c) => c.name)}
        currentUser={currentUser}
      />

      {/* Resource Detail Slideover Drawer */}
      <ResourceDetailDrawer
        resource={selectedResource}
        onClose={() => setSelectedResource(null)}
        onOpenLink={handleOpenResource}
        onEdit={(res) => {
          setEditingResource(res);
          setIsAddModalOpen(true);
        }}
        onDelete={handleDeleteResource}
        onToggleFavorite={handleToggleFavorite}
        onTogglePinned={handleTogglePinned}
      />

      {/* Universal Search Modal (⌘K) */}
      <UniversalSearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onSelectResource={setSelectedResource}
        onOpenResourceLink={handleOpenResource}
      />

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-indigo-600 text-white text-xs font-semibold shadow-2xl border border-indigo-400/40 animate-fade-in flex items-center gap-2">
          <span>✨</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
