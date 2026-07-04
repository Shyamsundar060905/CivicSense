import { Types } from "mongoose";

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: "citizen" | "admin";
}

export interface ISignup {
  name: string;
  email: string;
  password: string;
}
