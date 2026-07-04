import { Router } from "express";
import {
  getNotifications,
  markOneRead,
  markAllRead,
  deleteOne,
  deleteAll,
} from "../controller/NotificationController";
import { protect } from "../middleware/authMiddleware"; // adjust to your actual middleware name

const router = Router();

router.use(protect);

router.get("/", getNotifications);
router.patch("/read-all", markAllRead); // before /:id to avoid conflict
router.patch("/:id/read", markOneRead);
router.delete("/delete-all", deleteAll); // before /:id to avoid conflict
router.delete("/:id", deleteOne);

export default router;
