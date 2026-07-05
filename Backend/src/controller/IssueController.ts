import express from "express";
import { IIssue, IssueInput } from "../interfaces/issue.interface";
import { AppError } from "../middleware/errorMiddleware";
import Issue from "../Schemas/Issue";
import { getIssueAnalytics } from "../services/analyticsService";
import { analyzeIssue } from "../services/civicIntelligence";
import { detectDuplicate } from "../services/duplicateDetection";
import { getIO } from "../socket/index";
import { NotificationService } from "../services/NotificationService";

import catchAsync from "../utils/catchAsync";

type AuthenticatedRequest = express.Request & {
  user: {
    _id: import("mongoose").Types.ObjectId;
    email: string;
    role: "citizen" | "admin";
  };
};

import * as IssueService from "../services/issueService";

export const createIssue = catchAsync(async (req, res) => {
  const issue = await IssueService.createIssue(req.body, req.user!._id);

  res.status(201).json({
    success: true,
    data: { id: issue._id },
  });
});

export const listIssues = catchAsync(
  async (req: express.Request, res: express.Response): Promise<void> => {
    const { status, category } = req.query;

    const filter: any = {};
    if (status) filter.status = status;
    if (category) filter.category = category;

    const issues = await Issue.find(filter)
      .populate("reportedBy", "name role")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, issues });
  },
);

export const getIssue = catchAsync(
  async (req: express.Request, res: express.Response): Promise<void> => {
    const { id } = req.params;

    const issue = await Issue.findById(id).populate("reportedBy", "name role");
    if (!issue) {
      const error: AppError = new Error("Issue not found");
      error.statusCode = 404;
      throw error;
    }
    res.status(200).json({ issue });
  },
);

export const updateIssueStatus = catchAsync(
  async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
    const { id } = req.params;
    const { status, comment } = req.body as {
      status?: "open" | "in-progress" | "closed";
      comment?: string;
    };

    if (!status || !["open", "in-progress", "closed"].includes(status)) {
      const error: AppError = new Error("Valid status is required");
      error.statusCode = 400;
      throw error;
    }

    const issue = await Issue.findById(id);
    if (!issue) {
      const error: AppError = new Error("Issue not found");
      error.statusCode = 404;
      throw error;
    }

    issue.status = status;
    issue.timeline.push({
      status,
      message:
        comment ||
        `Issue marked as ${status.replace("-", " ")} by city operations.`,
      actor:
        req.user.role === "admin" ? "Admin Command Center" : "City Operations",
      createdAt: new Date(),
    });

    if (comment) {
      issue.adminComments.push({
        message: comment,
        author: "City Operations",
        createdAt: new Date(),
      });
    }

    await issue.save();

    // Notify the citizen (reportedBy)
    let notifTitle = "Issue Status Updated";
    let notifDesc = `Your issue "${issue.title}" status has been updated to ${status.replace("-", " ")}.`;
    if (status === "closed") {
      notifTitle = "Issue Resolved";
      notifDesc = `Your issue "${issue.title}" has been fixed/resolved.`;
    }
    if (comment) {
      notifDesc += ` Comment: ${comment}`;
    }

    try {
      await NotificationService.createForUsers(
        [issue.reportedBy],
        issue._id,
        notifTitle,
        notifDesc,
      );

      const io = getIO();
      io.to(issue.reportedBy.toString()).emit("notification");
    } catch (err) {
      console.error("Failed to send status update notification:", err);
    }

    res.status(200).json({ success: true, issue });
  },
);

export const upvoteIssue = catchAsync(
  async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
    const { id } = req.params;
    const issue = await Issue.findByIdAndUpdate(
      id,
      { $inc: { upvotes: 1 } },
      { new: true },
    );

    if (!issue) {
      const error: AppError = new Error("Issue not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({ success: true, upvotes: issue.upvotes });
  },
);

export const issueAnalytics = catchAsync(
  async (_req: AuthenticatedRequest, res: express.Response): Promise<void> => {
    const analytics = await getIssueAnalytics();
    res.status(200).json({ success: true, analytics });
  },
);
