"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createIssue = void 0;
const Issue_1 = __importDefault(require("../Schemas/Issue"));
const User_1 = __importDefault(require("../Schemas/User"));
const socket_1 = require("../socket");
const civicIntelligence_1 = require("../services/civicIntelligence");
const duplicateDetection_1 = require("../services/duplicateDetection");
const NotificationService_1 = require("../services/NotificationService");
const createIssue = async (issueBody, userId) => {
    const intelligence = (0, civicIntelligence_1.analyzeIssue)(issueBody);
    const duplicate = await (0, duplicateDetection_1.detectDuplicate)(issueBody);
    const inserted = await Issue_1.default.create({
        ...issueBody,
        ...intelligence,
        ...duplicate,
        timeline: [
            {
                status: "open",
                message: `Report received and routed to ${intelligence.department}.`,
                actor: "Civic Intelligence Engine",
                createdAt: new Date(),
            },
        ],
        reportedBy: userId,
    });
    // Notify citizen
    await NotificationService_1.NotificationService.createForUsers([userId], inserted._id, "Issue Created", `Your issue "${inserted.title}" has been successfully created and is being reviewed.`);
    // Notify all admins
    const admins = await User_1.default.find({ role: "admin" }).select("_id");
    const adminIds = admins.map((admin) => admin._id);
    if (adminIds.length > 0) {
        await NotificationService_1.NotificationService.createForUsers(adminIds, inserted._id, "New Issue Reported", `${inserted.title} has been reported.`);
    }
    // Notify connected clients
    const io = (0, socket_1.getIO)();
    io.to(inserted.reportedBy.toString()).emit("notification");
    // Notify each admin
    adminIds.forEach((id) => {
        io.to(id.toString()).emit("notification");
    });
    return inserted;
};
exports.createIssue = createIssue;
