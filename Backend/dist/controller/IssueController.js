"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.issueAnalytics = exports.upvoteIssue = exports.updateIssueStatus = exports.getIssue = exports.listIssues = exports.createIssue = void 0;
const Issue_1 = __importDefault(require("../Schemas/Issue"));
const analyticsService_1 = require("../services/analyticsService");
const index_1 = require("../socket/index");
const NotificationService_1 = require("../services/NotificationService");
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const IssueService = __importStar(require("../services/issueService"));
exports.createIssue = (0, catchAsync_1.default)(async (req, res) => {
    const issue = await IssueService.createIssue(req.body, req.user._id);
    res.status(201).json({
        success: true,
        data: { id: issue._id },
    });
});
exports.listIssues = (0, catchAsync_1.default)(async (req, res) => {
    const { status, category } = req.query;
    const filter = {};
    if (status)
        filter.status = status;
    if (category)
        filter.category = category;
    const issues = await Issue_1.default.find(filter)
        .populate("reportedBy", "name role")
        .sort({ createdAt: -1 });
    res.status(200).json({ success: true, issues });
});
exports.getIssue = (0, catchAsync_1.default)(async (req, res) => {
    const { id } = req.params;
    const issue = await Issue_1.default.findById(id).populate("reportedBy", "name role");
    if (!issue) {
        const error = new Error("Issue not found");
        error.statusCode = 404;
        throw error;
    }
    res.status(200).json({ issue });
});
exports.updateIssueStatus = (0, catchAsync_1.default)(async (req, res) => {
    const { id } = req.params;
    const { status, comment } = req.body;
    if (!status || !["open", "in-progress", "closed"].includes(status)) {
        const error = new Error("Valid status is required");
        error.statusCode = 400;
        throw error;
    }
    const issue = await Issue_1.default.findById(id);
    if (!issue) {
        const error = new Error("Issue not found");
        error.statusCode = 404;
        throw error;
    }
    issue.status = status;
    issue.timeline.push({
        status,
        message: comment ||
            `Issue marked as ${status.replace("-", " ")} by city operations.`,
        actor: req.user.role === "admin" ? "Admin Command Center" : "City Operations",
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
        await NotificationService_1.NotificationService.createForUsers([issue.reportedBy], issue._id, notifTitle, notifDesc);
        const io = (0, index_1.getIO)();
        io.to(issue.reportedBy.toString()).emit("notification");
    }
    catch (err) {
        console.error("Failed to send status update notification:", err);
    }
    res.status(200).json({ success: true, issue });
});
exports.upvoteIssue = (0, catchAsync_1.default)(async (req, res) => {
    const { id } = req.params;
    const issue = await Issue_1.default.findByIdAndUpdate(id, { $inc: { upvotes: 1 } }, { new: true });
    if (!issue) {
        const error = new Error("Issue not found");
        error.statusCode = 404;
        throw error;
    }
    res.status(200).json({ success: true, upvotes: issue.upvotes });
});
exports.issueAnalytics = (0, catchAsync_1.default)(async (_req, res) => {
    const analytics = await (0, analyticsService_1.getIssueAnalytics)();
    res.status(200).json({ success: true, analytics });
});
