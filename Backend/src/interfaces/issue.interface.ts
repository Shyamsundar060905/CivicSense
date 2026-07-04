import mongoose, { Document, Schema } from "mongoose";

export interface IIssue extends Document {
  title: string;
  description: string;
  location: string;
  status: "open" | "in-progress" | "closed";
  priority: "low" | "medium" | "high";
  category: string;
  images: string[];
  latitude?: number;
  longitude?: number;
  severityScore: number;
  severityLevel: "low" | "medium" | "high" | "critical";
  aiConfidence: number;
  smartTags: string[];
  department: string;
  estimatedResolutionHours: number;
  escalationRisk: number;
  duplicateGroupId?: string;
  duplicateScore: number;
  aiSummary: string;
  aiRecommendation: string;
  timeline: Array<{
    status: string;
    message: string;
    actor: string;
    createdAt: Date;
  }>;
  upvotes: number;
  adminComments: Array<{
    message: string;
    author: string;
    createdAt: Date;
  }>;
  resolutionProofImages: string[];
  reportedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IssueInput {
  title: string;
  description: string;
  location: string;
  priority?: "low" | "medium" | "high";
  category?: string;
  images?: string[];
  latitude?: number;
  longitude?: number;
  reportedBy?: string;
}
