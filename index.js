import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";

const app = express();
const server = createServer(app);

const PORT = 3000;
const ROOM = "group";

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  // =========================
  // JOIN ROOM
  // =========================

  socket.on("joinRoom", (userName) => {
    if (
      typeof userName !== "string" ||
      !userName.trim()
    ) {
      return;
    }

    const name = userName.trim();

    socket.userName = name;
    socket.join(ROOM);

    console.log(`${name} joined the room`);

    // Tell everyone else that this user joined
    socket.to(ROOM).emit("roomNotice", name);
  });

  // =========================
  // CHAT MESSAGE
  // =========================

  socket.on("chatMessage", (msg) => {

    if (!msg || typeof msg !== "object") {
      return;
    }

    if (
      typeof msg.user !== "string" ||
      typeof msg.text !== "string"
    ) {
      return;
    }

    const newMessage = {
      user: msg.user,
      text: msg.text,
      time: msg.time || new Date().toISOString(),
    };

    // IMPORTANT:
    // Send message to everyone EXCEPT sender
    socket.to(ROOM).emit(
      "chatMessage",
      newMessage
    );
  });

  // =========================
  // TYPING
  // =========================

  socket.on("typing", (userName) => {
    if (!userName) return;

    socket.to(ROOM).emit(
      "typing",
      userName
    );
  });

  // =========================
  // STOP TYPING
  // =========================

  socket.on("stopTyping", (userName) => {
    if (!userName) return;

    socket.to(ROOM).emit(
      "stopTyping",
      userName
    );
  });

  // =========================
  // DISCONNECT
  // =========================

  socket.on("disconnect", () => {
    console.log(
      ` ${socket.userName || "User"} disconnected`
    );
  });
});

// =========================
// TEST ROUTE
// =========================

app.get("/", (req, res) => {
  res.send("Socket.IO chat server is running ");
});

// =========================
// START SERVER
// =========================

server.listen(PORT, () => {
  console.log(
    ` Server running at http://localhost:${PORT}`
  );
});