import express from "express";
import User from "../Schemas/User";
import { AppError } from "../middleware/errorMiddleware";
import jwt from "jsonwebtoken";
import { ISignup, IUser } from "../interfaces/user.interface";
import { generateToken } from "../utils/token";
import catchAsync from "../utils/catchAsync";

export const login = catchAsync(
  async (req: express.Request, res: express.Response): Promise<void> => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      const error: AppError = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    const isMatch = await User.comparePassword(password, user.password);
    if (!isMatch) {
      const error: AppError = new Error("Password does not match");
      error.statusCode = 401;
      throw error;
    }

    const token = generateToken(user._id.toString());
    const { password: _, ...safeUser } = user.toObject();

    res.status(200).json({
      success: true,
      token,
      user: safeUser,
    });
  },
);

export const signup = catchAsync(
  async (req: express.Request, res: express.Response): Promise<void> => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      const error: AppError = new Error("Fields are not complete");
      error.statusCode = 400;
      throw error;
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      const error: AppError = new Error("User already exists. Try logging in");
      error.statusCode = 409;
      throw error;
    }

    let role = "citizen";
    if (req.body.role === "admin") {
      const systemAdminSecret = process.env.ADMIN_SECRET || "admin123";
      if (req.body.adminSecret === systemAdminSecret) {
        role = "admin";
      } else {
        const error: AppError = new Error("Invalid admin secret");
        error.statusCode = 403;
        throw error;
      }
    }

    const hashedPassword = await User.hashPassword(password);

    const inserted = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    const token = generateToken(inserted._id.toString());
    const { password: _, ...safeUser } = inserted.toObject();

    res.status(201).json({
      success: true,
      message: "We have successfully signed up",
      token,
      user: safeUser,
    });
  },
);
