"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const Notification_1 = require("../Schemas/Notification");
exports.NotificationService = {
    createForUsers: (userIds, issueId, title, description) => {
        const docs = userIds.map((userId) => ({
            userId,
            issueId,
            title,
            description,
        }));
        return Notification_1.Notification.insertMany(docs);
    },
    getForUser: (userId) => Notification_1.Notification.find({ userId }).sort({ createdAt: -1 }),
    markOneRead: (id, userId) => Notification_1.Notification.findOneAndUpdate({ _id: id, userId }, { read: true }, { new: true }),
    markAllRead: (userId) => Notification_1.Notification.updateMany({ userId, read: false }, { read: true }),
    deleteOne: (id, userId) => Notification_1.Notification.deleteOne({ issueId: id, userId }),
    deleteAll: (userId) => Notification_1.Notification.deleteMany({ userId }),
};
