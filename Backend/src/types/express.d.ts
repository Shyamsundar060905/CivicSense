// types/express.d.ts
import { Types } from "mongoose";

export {}; // ADD THIS

declare global {
  namespace Express {
    interface UserPayload {
      _id: Types.ObjectId;
      email: string;
      role: "citizen" | "admin";
    }

    interface Request {
      user?: UserPayload;
    }
  }
}
