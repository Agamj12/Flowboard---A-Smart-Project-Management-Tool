const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true }, // Mapped to frontend mock IDs
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String }, // Hashed password
  avatar: { type: String },
  bio: { type: String, default: "Welcome to Flowboard!" },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model("User", UserSchema);

