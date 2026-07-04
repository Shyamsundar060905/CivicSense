export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'citizen' | 'admin';
  createdAt?: string;
  updatedAt?: string;
}

export interface Issue {
  _id: string;
  title: string;
  description: string;
  location: string;
  status: 'open' | 'in-progress' | 'closed';
  priority: 'low' | 'medium' | 'high';
  category: string;
  images: string[];
  latitude?: number;
  longitude?: number;
  severityScore?: number;
  severityLevel?: 'low' | 'medium' | 'high' | 'critical';
  aiConfidence?: number;
  smartTags?: string[];
  department?: string;
  estimatedResolutionHours?: number;
  escalationRisk?: number;
  duplicateGroupId?: string;
  duplicateScore?: number;
  aiSummary?: string;
  aiRecommendation?: string;
  timeline?: IssueTimelineItem[];
  upvotes?: number;
  adminComments?: AdminComment[];
  resolutionProofImages?: string[];
  reportedBy: User | string;
  createdAt: string;
  updatedAt: string;
}

export interface IssueTimelineItem {
  status: string;
  message: string;
  actor: string;
  createdAt: string;
}

export interface AdminComment {
  message: string;
  author: string;
  createdAt: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user?: User;
  message?: string;
}

export interface CreateIssueInput {
  title: string;
  description: string;
  location: string;
  category: string;
  priority?: 'low' | 'medium' | 'high';
  images?: string[];
  latitude?: number;
  longitude?: number;
}

export interface IssueAnalytics {
  totals: {
    total: number;
    active: number;
    resolved: number;
    highRisk: number;
    newThisWeek: number;
    avgSeverity: number;
  };
  byCategory: Array<{ name: string; value: number }>;
  byDepartment: Array<{ department: string; open: number; resolved: number }>;
  hotspots: Array<{ location: string; count: number; avgSeverity: number }>;
  trend: Array<{ day: string; reports: number }>;
  priorityQueue: Issue[];
  insights: string[];
}

export interface TrafficHotspot {
  id: string;
  name: string;
  area: string;
  latitude: number;
  longitude: number;
  congestion: 'moderate' | 'heavy' | 'severe';
  delayMinutes: number;
  reportCount: number;
  updatedAt: string;
}

export interface IssueCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  department: string;
}

export interface Notification {
  _id?: string;
  userId?: string;
  issueId?: string;
  title: string;
  description?: string;
  read: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateNotification {
  userId: string;
  issueId: string;
  title: string;
  description?: string;
}
