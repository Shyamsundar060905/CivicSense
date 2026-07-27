"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const IssueController_1 = require("../controller/IssueController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
router.get("/", authMiddleware_1.protect, IssueController_1.listIssues);
router.post("/add", authMiddleware_1.protect, IssueController_1.createIssue);
router.get("/analytics/summary", authMiddleware_1.protect, authMiddleware_1.requireAdmin, IssueController_1.issueAnalytics);
router.patch("/:id/status", authMiddleware_1.protect, authMiddleware_1.requireAdmin, IssueController_1.updateIssueStatus);
router.patch("/:id/upvote", authMiddleware_1.protect, IssueController_1.upvoteIssue);
router.get("/:id", authMiddleware_1.protect, IssueController_1.getIssue);
exports.default = router;
