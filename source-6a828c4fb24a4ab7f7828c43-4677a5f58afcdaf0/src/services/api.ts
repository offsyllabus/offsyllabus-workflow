import { Resource, TaskItem, UpcomingItem, ActivityItem, CustomCategory, UniversalSearchResult } from "../types";

const API_BASE = "/api";

export async function fetchResources(params?: {
  search?: string;
  category?: string;
  project?: string;
  person?: string;
  favorite?: boolean;
  pinned?: boolean;
  sort?: string;
}): Promise<Resource[]> {
  const query = new URLSearchParams();
  if (params?.search) query.set("search", params.search);
  if (params?.category) query.set("category", params.category);
  if (params?.project) query.set("project", params.project);
  if (params?.person) query.set("person", params.person);
  if (params?.favorite) query.set("favorite", "true");
  if (params?.pinned) query.set("pinned", "true");
  if (params?.sort) query.set("sort", params.sort);

  const res = await fetch(`${API_BASE}/resources?${query.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch resources");
  return res.json();
}

export async function createResource(data: Partial<Resource>): Promise<Resource> {
  const res = await fetch(`${API_BASE}/resources`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Failed to create resource" }));
    throw new Error(err.error || "Failed to create resource");
  }
  return res.json();
}

export async function updateResource(id: number, data: Partial<Resource>): Promise<Resource> {
  const res = await fetch(`${API_BASE}/resources/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update resource");
  return res.json();
}

export async function deleteResource(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/resources/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete resource");
}

export async function openResource(id: number, userName: string = "Abhishek"): Promise<Resource> {
  const res = await fetch(`${API_BASE}/resources/${id}/open`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userName }),
  });
  if (!res.ok) throw new Error("Failed to record resource open");
  return res.json();
}

export async function toggleFavorite(id: number): Promise<Resource> {
  const res = await fetch(`${API_BASE}/resources/${id}/toggle-favorite`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to toggle favorite");
  return res.json();
}

export async function togglePinned(id: number): Promise<Resource> {
  const res = await fetch(`${API_BASE}/resources/${id}/toggle-pinned`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to toggle pin");
  return res.json();
}

export async function getResourceDetails(id: number): Promise<{ resource: Resource; activities: ActivityItem[] }> {
  const res = await fetch(`${API_BASE}/resources/${id}`);
  if (!res.ok) throw new Error("Failed to get resource details");
  return res.json();
}

export async function fetchTasks(): Promise<TaskItem[]> {
  const res = await fetch(`${API_BASE}/tasks`);
  if (!res.ok) throw new Error("Failed to fetch tasks");
  return res.json();
}

export async function createTask(data: Partial<TaskItem>): Promise<TaskItem> {
  const res = await fetch(`${API_BASE}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create task");
  return res.json();
}

export async function updateTask(id: number, data: Partial<TaskItem>): Promise<TaskItem> {
  const res = await fetch(`${API_BASE}/tasks/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update task");
  return res.json();
}

export async function deleteTask(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/tasks/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete task");
}

export async function fetchUpcoming(): Promise<UpcomingItem[]> {
  const res = await fetch(`${API_BASE}/upcoming`);
  if (!res.ok) throw new Error("Failed to fetch upcoming");
  return res.json();
}

export async function createUpcoming(data: Partial<UpcomingItem>): Promise<UpcomingItem> {
  const res = await fetch(`${API_BASE}/upcoming`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create upcoming item");
  return res.json();
}

export async function fetchActivities(): Promise<ActivityItem[]> {
  const res = await fetch(`${API_BASE}/activities`);
  if (!res.ok) throw new Error("Failed to fetch activities");
  return res.json();
}

export async function fetchCustomCategories(): Promise<CustomCategory[]> {
  const res = await fetch(`${API_BASE}/categories`);
  if (!res.ok) throw new Error("Failed to fetch categories");
  return res.json();
}

export async function createCustomCategory(data: { name: string; icon?: string; color?: string }): Promise<CustomCategory> {
  const res = await fetch(`${API_BASE}/categories`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create category");
  return res.json();
}

export async function universalSearch(query: string): Promise<UniversalSearchResult> {
  const res = await fetch(`${API_BASE}/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error("Failed to run universal search");
  return res.json();
}

export async function reseedDatabase(): Promise<void> {
  await fetch(`${API_BASE}/seed`, { method: "POST" });
}
