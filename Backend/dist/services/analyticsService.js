"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getIssueAnalytics = void 0;
const Issue_1 = __importDefault(require("../Schemas/Issue"));
const weekAgo = () => {
    const date = new Date();
    date.setDate(date.getDate() - 7);
    return date;
};
const getIssueAnalytics = async () => {
    const issues = await Issue_1.default.find().sort({ createdAt: -1 }).lean();
    const activeIssues = issues.filter((issue) => issue.status !== "closed");
    const highRiskIssues = issues.filter((issue) => (issue.severityScore || 0) >= 70 || (issue.escalationRisk || 0) >= 75);
    const recentIssues = issues.filter((issue) => new Date(issue.createdAt) >= weekAgo());
    const byCategory = Object.values(issues.reduce((acc, issue) => {
        const key = issue.category || "other";
        acc[key] = acc[key] || { name: key.replace(/_/g, " "), value: 0 };
        acc[key].value += 1;
        return acc;
    }, {}));
    const byDepartment = Object.values(issues.reduce((acc, issue) => {
        const key = issue.department || "Urban Response Cell";
        acc[key] = acc[key] || { department: key, open: 0, resolved: 0 };
        if (issue.status === "closed")
            acc[key].resolved += 1;
        else
            acc[key].open += 1;
        return acc;
    }, {}));
    const hotspotMap = issues.reduce((acc, issue) => {
        const location = (issue.location || "Unknown ward").split(",")[0].trim();
        acc[location] = acc[location] || {
            location,
            count: 0,
            avgSeverity: 0,
        };
        acc[location].count += 1;
        acc[location].avgSeverity += issue.severityScore || 0;
        return acc;
    }, {});
    const hotspots = Object.values(hotspotMap)
        .map((hotspot) => ({
        ...hotspot,
        avgSeverity: Math.round(hotspot.avgSeverity / hotspot.count),
    }))
        .sort((a, b) => b.count * b.avgSeverity - a.count * a.avgSeverity)
        .slice(0, 6);
    const trend = Array.from({ length: 7 }).map((_, index) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - index));
        const label = date.toLocaleDateString("en-IN", {
            weekday: "short",
        });
        const count = issues.filter((issue) => {
            const created = new Date(issue.createdAt);
            return created.toDateString() === date.toDateString();
        }).length;
        return { day: label, reports: count };
    });
    return {
        totals: {
            total: issues.length,
            active: activeIssues.length,
            resolved: issues.filter((issue) => issue.status === "closed").length,
            highRisk: highRiskIssues.length,
            newThisWeek: recentIssues.length,
            avgSeverity: issues.length
                ? Math.round(issues.reduce((sum, issue) => sum + (issue.severityScore || 0), 0) /
                    issues.length)
                : 0,
        },
        byCategory,
        byDepartment,
        hotspots,
        trend,
        priorityQueue: highRiskIssues.slice(0, 8),
        insights: [
            `${activeIssues.length} active civic issues need department action.`,
            hotspots[0]
                ? `${hotspots[0].location} is the top hotspot with ${hotspots[0].count} reports.`
                : "No hotspot has crossed the alert threshold yet.",
            `${recentIssues.length} new reports were created in the last 7 days.`,
        ],
    };
};
exports.getIssueAnalytics = getIssueAnalytics;
