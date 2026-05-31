const mongoose = require("mongoose");

const AttachmentSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  url: { type: String, required: true },
  type: { type: String, enum: ["pdf", "png", "csv", "xlsheet", "other"], default: "other" },
  size: { type: String, required: true },
  created_at: { type: Date, default: Date.now }
});

const TaskSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  project_id: { type: Number, required: true },
  title: { type: String, required: true },
  description: { type: String, default: "" },
  assigned_to: { type: Number, default: null },
  priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
  status: { type: String, enum: ["Todo", "In Progress", "Done"], default: "Todo" },
  due_date: { type: Date, default: null },
  labels: [{ type: String }],
  attachments: [AttachmentSchema],
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Task", TaskSchema);
