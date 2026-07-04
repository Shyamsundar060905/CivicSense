import express, { Application } from "express";
import { createServer } from "http";
import mongoose from "mongoose";
import cors from "cors";
import UserRoutes from "./Routes/UserRoutes";
import AuthRoutes from "./Routes/AuthRoutes";
import dotenv from "dotenv";
import { errorHandler } from "./middleware/errorMiddleware";
import IssueRoutes from "./Routes/IssueRoutes";
import { initSocket } from "./socket"; // adjust path
import NotificationRoutes from "./Routes/NotificationRoutes";

dotenv.config();

const app: Application = express();
const httpServer = createServer(app); // wrap express

app.use(cors());
app.use(express.json());

app.use("/auth", AuthRoutes);
app.use("/issues", IssueRoutes);
app.use("/users", UserRoutes);
app.use("/notifications", NotificationRoutes);

const URI: string = `mongodb+srv://${process.env.DB_user}:${encodeURIComponent(process.env.DB_password!)}@smart-city.jpsjgvy.mongodb.net/smartcity?retryWrites=true&w=majority`;
mongoose
  .connect(URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

initSocket(httpServer); // init socket.io on the http server

httpServer.listen(PORT, () => console.log(`Server running on port ${PORT}`)); // httpServer, not app
