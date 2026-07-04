import mongoose, { Document, Schema, Model } from "mongoose";
import bcrypt from "bcryptjs";
import { IUser } from "../interfaces/user.interface";

interface IUserModel extends Model<IUser> {
  findByCredentials(email: string, password: string): Promise<IUser>;
  comparePassword(password: string, userPassword: string): Promise<boolean>;
  hashPassword(password: string): Promise<string>;
}

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["citizen", "admin"], default: "citizen" },
  },
  { timestamps: true },
);

UserSchema.statics.comparePassword = async function (
  password: string,
  userPassword: string,
) {
  const compare = await bcrypt.compare(password, userPassword);
  return compare;
};

UserSchema.statics.hashPassword = async function (
  password: string,
): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);
  return hashedPassword;
};

const User = mongoose.model<IUser, IUserModel>("User", UserSchema);
export default User;
