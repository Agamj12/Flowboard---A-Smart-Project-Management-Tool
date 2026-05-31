const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const connectDB = require("./config/db");

// Import Routes
const aiRoutes = require("./routes/ai.routes");
const authRoutes = require("./routes/auth.routes");
const projectRoutes = require("./routes/project.routes");
const taskRoutes = require("./routes/task.routes");
const workspaceRoutes = require("./routes/workspace.routes");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Connect to Database
connectDB();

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
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/workspace", workspaceRoutes);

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
