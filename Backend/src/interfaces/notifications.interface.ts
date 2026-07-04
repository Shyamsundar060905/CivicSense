import { Types } from "mongoose";

export interface INotification {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  issueId: Types.ObjectId;
  title: string;
  description?: string;
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICreateNotification {
  userId: Types.ObjectId;
  issueId: Types.ObjectId;
  title: string;
  description?: string;
}
