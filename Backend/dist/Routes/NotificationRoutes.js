"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const NotificationController_1 = require("../controller/NotificationController");
const authMiddleware_1 = require("../middleware/authMiddleware"); // adjust to your actual middleware name
const router = (0, express_1.Router)();
router.use(authMiddleware_1.protect);
router.get("/", NotificationController_1.getNotifications);
router.patch("/read-all", NotificationController_1.markAllRead); // before /:id to avoid conflict
router.patch("/:id/read", NotificationController_1.markOneRead);
router.delete("/delete-all", NotificationController_1.deleteAll); // before /:id to avoid conflict
router.delete("/:id", NotificationController_1.deleteOne);
exports.default = router;
