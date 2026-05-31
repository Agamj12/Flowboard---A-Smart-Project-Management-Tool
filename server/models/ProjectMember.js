const mongoose = require("mongoose");

const ProjectMemberSchema = new mongoose.Schema({
  project_id: { type: Number, required: true },
  user_id: { type: Number, required: true },
  role: { type: String, enum: ["Admin", "Member"], default: "Member" }
});

// Composite index to ensure a user is only registered once per project
ProjectMemberSchema.index({ project_id: 1, user_id: 1 }, { unique: true });

module.exports = mongoose.model("ProjectMember", ProjectMemberSchema);
