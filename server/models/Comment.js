const mongoose = require("mongoose");

const CommentSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  task_id: { type: Number, required: true },
  user_id: { type: Number, required: true },
  comment_text: { type: String, required: true },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Comment", CommentSchema);
