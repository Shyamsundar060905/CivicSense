import {
  createIssue,
  listIssues,
  getIssue,
  updateIssueStatus,
  upvoteIssue,
  issueAnalytics,
} from "../controller/IssueController";
import { protect, requireAdmin } from "../middleware/authMiddleware";
import express from "express";

const router = express.Router();

router.get("/", protect, listIssues);
router.post("/add", protect, createIssue);
router.get("/analytics/summary", protect, requireAdmin, issueAnalytics);
router.patch("/:id/status", protect, requireAdmin, updateIssueStatus);
router.patch("/:id/upvote", protect, upvoteIssue);
router.get("/:id", protect, getIssue);

export default router;
