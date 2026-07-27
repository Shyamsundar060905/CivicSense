"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const User_1 = __importDefault(require("../Schemas/User"));
const authMiddleware_1 = require("../middleware/authMiddleware");
const userRouter = express_1.default.Router();
userRouter.post("/", authMiddleware_1.protect, authMiddleware_1.requireAdmin, async (req, res) => {
    try {
        const user = new User_1.default(req.body);
        const savedUser = await user.save();
        res.status(201).json(savedUser);
    }
    catch (error) {
        res.status(500).json({ error: "Failed to create user" });
    }
});
userRouter.get("/", authMiddleware_1.protect, authMiddleware_1.requireAdmin, async (req, res) => {
    try {
        const users = await User_1.default.find().select("-password");
        res.json(users);
    }
    catch (error) {
        res.status(500).json({ error: "Failed to get users" });
    }
});
exports.default = userRouter;
