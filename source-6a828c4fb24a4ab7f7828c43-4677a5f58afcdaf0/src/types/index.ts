export interface Resource {
  id: number;
  name: string;
  url: string;
  category: string;
  description: string;
  personResponsible: string;
  project: string;
  deadline: string;
  tags: string;
  isFavorite: boolean;
  isPinned: boolean;
  openedCount: number;
  lastOpenedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskItem {
  id: number;
  title: string;
  category: string;
  status: 'todo' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate: string;
  assignee: string;
  resourceId?: number | null;
  createdAt?: string;
}

export interface UpcomingItem {
  id: number;
  title: string;
  type: 'scholarship' | 'course' | 'quest' | 'content' | 'marketing' | 'website' | 'crm' | 'resource' | 'general';
  date: string;
  person: string;
  resourceId?: number | null;
  linkUrl?: string;
  description: string;
  createdAt?: string;
}

export interface ActivityItem {
  id: number;
  action: 'created' | 'opened' | 'updated' | 'deleted' | 'pinned' | 'favorite';
  resourceId?: number | null;
  resourceName: string;
  userName: string;
  details: string;
  createdAt: string;
}

export interface CustomCategory {
  id: number;
  name: string;
  icon: string;
  color: string;
  createdAt?: string;
}

export interface UniversalSearchResult {
  query: string;
  resources: Resource[];
  tasks: TaskItem[];
  upcoming: UpcomingItem[];
  total: number;
}

export type ActiveNavSection = 
  | 'dashboard'
  | 'resources'
  | 'favorites'
  | 'recently_used'
  | 'upcoming'
  | 'tasks'
  | 'crm'
  | 'courses'
  | 'scholarships'
  | 'programs'
  | 'quests'
  | 'social_media'
  | 'content'
  | 'influencers'
  | 'leads'
  | 'website'
  | 'marketing'
  | 'suppliers'
  | 'team';
