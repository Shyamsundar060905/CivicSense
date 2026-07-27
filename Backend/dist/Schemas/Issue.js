"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const IssueSchema = new mongoose_1.default.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    status: { type: String, default: "open" },
    priority: { type: String, default: "medium" },
    category: { type: String, required: true },
    images: [{ type: String }],
    latitude: { type: Number },
    longitude: { type: Number },
    severityScore: { type: Number, default: 45 },
    severityLevel: { type: String, default: "medium" },
    aiConfidence: { type: Number, default: 0.72 },
    smartTags: [{ type: String }],
    department: { type: String, default: "Urban Response Cell" },
    estimatedResolutionHours: { type: Number, default: 48 },
    escalationRisk: { type: Number, default: 30 },
    duplicateGroupId: { type: String },
    duplicateScore: { type: Number, default: 0 },
    aiSummary: { type: String, default: "" },
    aiRecommendation: { type: String, default: "" },
    timeline: [
        {
            status: { type: String, required: true },
            message: { type: String, required: true },
            actor: { type: String, default: "System" },
            createdAt: { type: Date, default: Date.now },
        },
    ],
    upvotes: { type: Number, default: 0 },
    adminComments: [
        {
            message: { type: String, required: true },
            author: { type: String, default: "City Operations" },
            createdAt: { type: Date, default: Date.now },
        },
    ],
    resolutionProofImages: [{ type: String }],
    reportedBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
}, { timestamps: true });
exports.default = mongoose_1.default.model("Issue", IssueSchema);
