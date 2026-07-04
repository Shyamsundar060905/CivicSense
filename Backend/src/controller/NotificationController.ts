import { Request, Response, NextFunction } from "express";
import { NotificationService } from "../services/NotificationService";

export const getNotifications = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const notifications = await NotificationService.getForUser(
      req.user!._id.toString(),
    );
    res.json({ notifications });
  } catch (err) {
    next(err);
  }
};

export const markOneRead = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params as { id: string };
    const notification = await NotificationService.markOneRead(
      id,
      req.user!._id.toString(),
    );
    if (!notification)
      res.status(404).json({ message: "Notification not found" });
    else res.json({ notification });
  } catch (err) {
    next(err);
  }
};

export const markAllRead = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    await NotificationService.markAllRead(req.user!._id.toString());
    res.json({ message: "All notifications marked as read" });
  } catch (err) {
    next(err);
  }
};

export const deleteOne = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params as { id: string };
    const notification = await NotificationService.deleteOne(
      id,
      req.user!._id.toString(),
    );
    if (!notification)
      res.status(404).json({ message: "Notification not found" });
    else res.json({ message: "Notification deleted" });
  } catch (err) {
    next(err);
  }
};

export const deleteAll = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    await NotificationService.deleteAll(req.user!._id.toString());
    res.json({ message: "All notifications deleted" });
  } catch (err) {
    next(err);
  }
};
