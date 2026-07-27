"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = require("http");
const mongoose_1 = __importDefault(require("mongoose"));
const cors_1 = __importDefault(require("cors"));
const UserRoutes_1 = __importDefault(require("./Routes/UserRoutes"));
const AuthRoutes_1 = __importDefault(require("./Routes/AuthRoutes"));
const dotenv_1 = __importDefault(require("dotenv"));
const errorMiddleware_1 = require("./middleware/errorMiddleware");
const IssueRoutes_1 = __importDefault(require("./Routes/IssueRoutes"));
const socket_1 = require("./socket"); // adjust path
const NotificationRoutes_1 = __importDefault(require("./Routes/NotificationRoutes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const httpServer = (0, http_1.createServer)(app); // wrap express
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use("/auth", AuthRoutes_1.default);
app.use("/issues", IssueRoutes_1.default);
app.use("/users", UserRoutes_1.default);
app.use("/notifications", NotificationRoutes_1.default);
const URI = `mongodb+srv://${process.env.DB_user}:${encodeURIComponent(process.env.DB_password)}@smart-city.jpsjgvy.mongodb.net/smartcity?retryWrites=true&w=majority`;
mongoose_1.default
    .connect(URI)
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.log(err));
app.use(errorMiddleware_1.errorHandler);
const PORT = process.env.PORT || 5000;
(0, socket_1.initSocket)(httpServer); // init socket.io on the http server
httpServer.listen(PORT, () => console.log(`Server running on port ${PORT}`)); // httpServer, not app
