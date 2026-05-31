const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const aiRoutes = require("./routes/ai.routes");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Configure CORS and parser middlewares
app.use(cors());
app.use(express.json());

// Inject Socket.IO into req object for controller triggers
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Mount Routes
app.use("/api/ai", aiRoutes);

// Socket.io Events Setup
io.on("connection", (socket) => {
  console.log("Socket client connected:", socket.id);

  // Broadcast live updates (task updates, status changes) to all clients
  socket.on("task_action", (data) => {
    socket.broadcast.emit("task_action_broadcast", data);
  });

  socket.on("disconnect", () => {
    console.log("Socket client disconnected:", socket.id);
  });
});

// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Ask AJ Backend is running on port ${PORT}`);
});
