"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const AuthController_1 = require("../controller/AuthController");
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
router.post("/login", AuthController_1.login);
router.post("/signup", AuthController_1.signup);
exports.default = router;
