const mongoose = require("mongoose");

const ActivitySchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  user_id: { type: Number, required: true },
  action: { type: String, required: true },
  target: { type: String, required: true },
  project_id: { type: Number },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Activity", ActivitySchema);
