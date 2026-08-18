import { Server } from "socket.io";
import { createServer } from "node:http";
import express from "express";

const app = express();
const server = createServer(app);

const ROOM = "group";

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"],
    },
});

io.on("connection", (socket) => {
    console.log("a user connected:", socket.id);

    socket.on("joinRoom", (userName) => {
        if (!userName || typeof userName !== "string") return;

        socket.join(ROOM);

        console.log(`${userName} joined the room`);

        // Notify everyone except the new user
        socket.to(ROOM).emit("roomNotice", userName);
    });

    socket.on("chatMessage", (msg) => {
        if (!msg || typeof msg !== "string") return;

        // Send to everyone except sender
        socket.to(ROOM).emit("chatMessage", msg);
    });

    socket.on("typing", (userName) => {
        socket.to(ROOM).emit("typing", userName);
    });

    socket.on("stopTyping", (userName) => {
        socket.to(ROOM).emit("stopTyping", userName);
    });

    socket.on("disconnect", () => {
        console.log("user disconnected:", socket.id);
    });
});

app.get("/", (req, res) => {
    res.send("<h1>Hello World</h1>");
});

server.listen(3000, () => {
    console.log("server running at http://localhost:3000");
});