import { Server, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import { IIssue } from "../interfaces/issue.interface";

interface ServerToClientEvents {
  new_issue: (issue: IIssue) => void;

  // Generic notification trigger
  notification: () => void;
}

interface ClientToServerEvents {
  register_location: (coords: { lat: number; lng: number }) => void;

  // Register logged-in user
  register_user: (userId: string) => void;
}

type TypedServer = Server<ClientToServerEvents, ServerToClientEvents>;
type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

let io: TypedServer;

export const initSocket = (httpServer: HttpServer): void => {
  io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: { origin: "*" },
  });

  io.on("connection", (socket: TypedSocket) => {
    console.log("client connected:", socket.id);

    socket.on("register_user", (userId) => {
      socket.join(userId);
      console.log(`Socket ${socket.id} joined room ${userId}`);
    });

    socket.on("register_location", ({ lat, lng }) => {
      (socket as any).lat = lat;
      (socket as any).lng = lng;
    });

    socket.on("disconnect", () => {
      console.log("client disconnected:", socket.id);
    });
  });
};

export const getIO = (): TypedServer => {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
};
