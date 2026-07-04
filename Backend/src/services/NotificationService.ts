import { Notification } from "../Schemas/Notification";
import type { ICreateNotification } from "../interfaces/notifications.interface";
import { Types } from "mongoose";

export const NotificationService = {
  createForUsers: (
    userIds: Types.ObjectId[],
    issueId: Types.ObjectId,
    title: string,
    description?: string,
  ) => {
    const docs: ICreateNotification[] = userIds.map((userId) => ({
      userId,
      issueId,
      title,
      description,
    }));
    return Notification.insertMany(docs);
  },

  getForUser: (userId: string) =>
    Notification.find({ userId }).sort({ createdAt: -1 }),

  markOneRead: (id: string, userId: string) =>
    Notification.findOneAndUpdate(
      { _id: id, userId },
      { read: true },
      { new: true },
    ),

  markAllRead: (userId: string) =>
    Notification.updateMany({ userId, read: false }, { read: true }),

  deleteOne: (id: string, userId: string) =>
    Notification.deleteOne({ issueId: id, userId }),

  deleteAll: (userId: string) => Notification.deleteMany({ userId }),
};
