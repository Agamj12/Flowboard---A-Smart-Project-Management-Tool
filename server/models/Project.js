const mongoose = require("mongoose");

const ProjectSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, default: "" },
  owner_id: { type: Number, required: true },
  color: { type: String },
  icon: { type: String },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Project", ProjectSchema);
