const User = require("../models/User");
const { hashPassword, verifyPassword } = require("../utils/auth");

class AuthController {
  async register(req, res) {
    try {
      const { name, email, password } = req.body;
      if (!password || password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
      }
      let user = await User.findOne({ email: email.trim().toLowerCase() });
      if (user) {
        return res.status(400).json({ error: "Email already registered" });
      }
      user = new User({
        id: Date.now(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: hashPassword(password),
        bio: "Welcome to Flowboard!"
      });
      await user.save();
      
      // Hide password hash in response
      const responseUser = user.toObject();
      delete responseUser.password;
      return res.status(201).json(responseUser);
    } catch (error) {
      console.error("Register Error:", error);
      res.status(500).json({ error: "Registration failed" });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email) return res.status(400).json({ error: "Email is required" });
      if (!password) return res.status(400).json({ error: "Password is required" });
      
      const normalizedEmail = email.trim().toLowerCase();
      let user = await User.findOne({ email: normalizedEmail });
      
      if (!user) {
        // Automatically register on first login, mirroring frontend mock behavior
        const namePart = normalizedEmail.split("@")[0] || "User";
        const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
        user = new User({
          id: Date.now(),
          name: formattedName,
          email: normalizedEmail,
          password: hashPassword(password),
          bio: "Welcome to Flowboard!"
        });
        await user.save();
      } else {
        // Verify password if user exists and has a password set
        if (user.password) {
          if (!verifyPassword(password, user.password)) {
            return res.status(401).json({ error: "Invalid password" });
          }
        } else {
          // Upgrade legacy user by setting the password they just logged in with
          user.password = hashPassword(password);
          await user.save();
        }
      }
      
      // Hide password hash in response
      const responseUser = user.toObject();
      delete responseUser.password;
      return res.status(200).json(responseUser);
    } catch (error) {
      console.error("Login Error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  }

  async update(req, res) {
    try {
      const { id, name, email, bio } = req.body;
      const user = await User.findOneAndUpdate(
        { id: Number(id) },
        { name, email, bio },
        { new: true }
      );
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const responseUser = user.toObject();
      delete responseUser.password;
      return res.status(200).json(responseUser);
    } catch (error) {
      console.error("Update Profile Error:", error);
      res.status(500).json({ error: "Profile update failed" });
    }
  }

  async changePassword(req, res) {
    try {
      const { userId, currentPassword, newPassword } = req.body;
      if (!userId || !currentPassword || !newPassword) {
        return res.status(400).json({ error: "All fields are required" });
      }
      const user = await User.findOne({ id: Number(userId) });
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // If user has a password, verify it
      if (user.password && !verifyPassword(currentPassword, user.password)) {
        return res.status(401).json({ error: "Incorrect current password" });
      }
      
      user.password = hashPassword(newPassword);
      await user.save();
      return res.status(200).json({ success: true, message: "Password updated successfully" });
    } catch (error) {
      console.error("Change Password Error:", error);
      res.status(500).json({ error: "Failed to change password" });
    }
  }
}

module.exports = new AuthController();

