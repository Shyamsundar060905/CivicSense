import express from "express";
import User from "../Schemas/User";
import { protect, requireAdmin } from "../middleware/authMiddleware";

const userRouter = express.Router();

userRouter.post("/", protect, requireAdmin, async (req, res) => {
  try {
    const user = new User(req.body);
    const savedUser = await user.save();
    res.status(201).json(savedUser);
  } catch (error) {
    res.status(500).json({ error: "Failed to create user" });
  }
});

userRouter.get("/", protect, requireAdmin, async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Failed to get users" });
  }
});

export default userRouter;
