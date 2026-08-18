import { Server } from "socket.io";
import { createServer } from "node:http";
import express from "express";

const app = express();
const server = createServer(app);

const ROOM = 'group'

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"],
    }
});

io.on("connection", (socket) => {
    console.log("a user connected", socket.id);

    socket.on('joinRoom',async (userName) => {
        console.log(`${userName} is joining the Room`)

        await socket.join(ROOM);
        socket.to(ROOM).emit('roomNotice', userName);
    })

    socket.on('chatMessage', (msg) => {
        socket.to(ROOM).emit('chatMessage', msg);
    })
});

app.get("/", (req, res) => {
    res.send("<h1>Hello World</h1>");
});

server.listen(3000, () => {
    console.log("server running at http://localhost:3000");
});