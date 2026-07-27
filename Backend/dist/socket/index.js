"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getIO = exports.initSocket = void 0;
const socket_io_1 = require("socket.io");
let io;
const initSocket = (httpServer) => {
    io = new socket_io_1.Server(httpServer, {
        cors: { origin: "*" },
    });
    io.on("connection", (socket) => {
        console.log("client connected:", socket.id);
        socket.on("register_user", (userId) => {
            socket.join(userId);
            console.log(`Socket ${socket.id} joined room ${userId}`);
        });
        socket.on("register_location", ({ lat, lng }) => {
            socket.lat = lat;
            socket.lng = lng;
        });
        socket.on("disconnect", () => {
            console.log("client disconnected:", socket.id);
        });
    });
};
exports.initSocket = initSocket;
const getIO = () => {
    if (!io)
        throw new Error("Socket.io not initialized");
    return io;
};
exports.getIO = getIO;
