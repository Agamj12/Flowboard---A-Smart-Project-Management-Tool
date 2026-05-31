const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  user_id: { type: Number, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ["task", "comment", "invite", "status"], required: true },
  is_read: { type: Boolean, default: false },
  link: { type: String },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Notification", NotificationSchema);
