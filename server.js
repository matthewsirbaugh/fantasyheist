import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import crypto from "crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.NODE_ENV === "production" ? false : ["http://localhost:5173"],
  },
});

// Serve static files from client/dist
app.use(express.static(join(__dirname, "client", "dist")));

// In-memory room storage
const rooms = new Map();

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code;
  do {
    code = Array.from(crypto.randomBytes(4))
      .map((b) => chars[b % chars.length])
      .join("");
  } while (rooms.has(code));
  return code;
}

// Socket.io logic
io.on("connection", (socket) => {
  let currentRoom = null;

  socket.on("create-room", (callback) => {
    const code = generateRoomCode();
    rooms.set(code, { state: null, clients: new Set([socket.id]) });
    socket.join(code);
    currentRoom = code;
    callback({ code, peerCount: 1 });
  });

  socket.on("join-room", (code, callback) => {
    const upper = code.toUpperCase();
    const room = rooms.get(upper);
    if (!room) {
      callback({ error: "Room not found" });
      return;
    }
    room.clients.add(socket.id);
    socket.join(upper);
    currentRoom = upper;
    callback({
      code: upper,
      peerCount: room.clients.size,
      state: room.state,
    });
    socket.to(upper).emit("peer-joined", { peerCount: room.clients.size });
  });

  socket.on("game-action", (action) => {
    if (!currentRoom) return;
    const room = rooms.get(currentRoom);
    if (!room) return;
    socket.to(currentRoom).emit("game-action", action);
  });

  socket.on("state-snapshot", (state) => {
    if (!currentRoom) return;
    const room = rooms.get(currentRoom);
    if (room) {
      room.state = state;
    }
  });

  socket.on("disconnect", () => {
    if (currentRoom) {
      const room = rooms.get(currentRoom);
      if (room) {
        room.clients.delete(socket.id);
        if (room.clients.size === 0) {
          rooms.delete(currentRoom);
        } else {
          io.to(currentRoom).emit("peer-left", { peerCount: room.clients.size });
        }
      }
    }
  });
});

// Catch-all: serve index.html for client-side routing
app.get("*", (req, res) => {
  res.sendFile(join(__dirname, "client", "dist", "index.html"));
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
