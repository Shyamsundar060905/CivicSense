"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Notification = void 0;
// models/Notification.ts
const mongoose_1 = __importDefault(require("mongoose"));
const notificationSchema = new mongoose_1.default.Schema({
    userId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    issueId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Issue",
        required: true,
    },
    title: { type: String, required: true },
    description: { type: String },
    read: { type: Boolean, default: false },
}, { timestamps: true });
exports.Notification = mongoose_1.default.model("Notification", notificationSchema);
