"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signup = exports.login = void 0;
const User_1 = __importDefault(require("../Schemas/User"));
const token_1 = require("../utils/token");
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
exports.login = (0, catchAsync_1.default)(async (req, res) => {
    const { email, password } = req.body;
    const user = await User_1.default.findOne({ email });
    if (!user) {
        const error = new Error("User not found.");
        error.statusCode = 404;
        throw error;
    }
    const isMatch = await User_1.default.comparePassword(password, user.password);
    if (!isMatch) {
        const error = new Error("Password does not match");
        error.statusCode = 401;
        throw error;
    }
    const token = (0, token_1.generateToken)(user._id.toString());
    const { password: _, ...safeUser } = user.toObject();
    res.status(200).json({
        success: true,
        token,
        user: safeUser,
    });
});
exports.signup = (0, catchAsync_1.default)(async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        const error = new Error("Fields are not complete");
        error.statusCode = 400;
        throw error;
    }
    const existingUser = await User_1.default.findOne({ email });
    if (existingUser) {
        const error = new Error("User already exists. Try logging in");
        error.statusCode = 409;
        throw error;
    }
    let role = "citizen";
    if (req.body.role === "admin") {
        const systemAdminSecret = process.env.ADMIN_SECRET || "admin123";
        if (req.body.adminSecret === systemAdminSecret) {
            role = "admin";
        }
        else {
            const error = new Error("Invalid admin secret");
            error.statusCode = 403;
            throw error;
        }
    }
    const hashedPassword = await User_1.default.hashPassword(password);
    const inserted = await User_1.default.create({
        name,
        email,
        password: hashedPassword,
        role,
    });
    const token = (0, token_1.generateToken)(inserted._id.toString());
    const { password: _, ...safeUser } = inserted.toObject();
    res.status(201).json({
        success: true,
        message: "We have successfully signed up",
        token,
        user: safeUser,
    });
});
