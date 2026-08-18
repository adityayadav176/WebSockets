import { Server } from "socket.io";
import {createServer} from "node:http";
import express from "express";

const app = express();
const server = createServer(app);

const io = new Server(server);

io.on('connection', (socket) => {
    console.log("a user connected", socket.id);
})

app.get("/", (req, res) => {
    res.send('<h1>Hello World</h1>')
})

server.listen(3000, () => {
    console.log('server running at http://localhost:3000');
})