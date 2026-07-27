"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAll = exports.deleteOne = exports.markAllRead = exports.markOneRead = exports.getNotifications = void 0;
const NotificationService_1 = require("../services/NotificationService");
const getNotifications = async (req, res, next) => {
    try {
        const notifications = await NotificationService_1.NotificationService.getForUser(req.user._id.toString());
        res.json({ notifications });
    }
    catch (err) {
        next(err);
    }
};
exports.getNotifications = getNotifications;
const markOneRead = async (req, res, next) => {
    try {
        const { id } = req.params;
        const notification = await NotificationService_1.NotificationService.markOneRead(id, req.user._id.toString());
        if (!notification)
            res.status(404).json({ message: "Notification not found" });
        else
            res.json({ notification });
    }
    catch (err) {
        next(err);
    }
};
exports.markOneRead = markOneRead;
const markAllRead = async (req, res, next) => {
    try {
        await NotificationService_1.NotificationService.markAllRead(req.user._id.toString());
        res.json({ message: "All notifications marked as read" });
    }
    catch (err) {
        next(err);
    }
};
exports.markAllRead = markAllRead;
const deleteOne = async (req, res, next) => {
    try {
        const { id } = req.params;
        const notification = await NotificationService_1.NotificationService.deleteOne(id, req.user._id.toString());
        if (!notification)
            res.status(404).json({ message: "Notification not found" });
        else
            res.json({ message: "Notification deleted" });
    }
    catch (err) {
        next(err);
    }
};
exports.deleteOne = deleteOne;
const deleteAll = async (req, res, next) => {
    try {
        await NotificationService_1.NotificationService.deleteAll(req.user._id.toString());
        res.json({ message: "All notifications deleted" });
    }
    catch (err) {
        next(err);
    }
};
exports.deleteAll = deleteAll;
