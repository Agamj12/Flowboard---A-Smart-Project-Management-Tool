const User = require("../models/User");

class AuthController {
  async register(req, res) {
    try {
      const { name, email } = req.body;
      let user = await User.findOne({ email: email.trim().toLowerCase() });
      if (user) {
        return res.status(400).json({ error: "Email already registered" });
      }
      user = new User({
        id: Date.now(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        bio: "Welcome to Flowboard!"
      });
      await user.save();
      return res.status(201).json(user);
    } catch (error) {
      console.error("Register Error:", error);
      res.status(500).json({ error: "Registration failed" });
    }
  }

  async login(req, res) {
    try {
      const { email } = req.body;
      if (!email) return res.status(400).json({ error: "Email is required" });
      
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
          bio: "Welcome to Flowboard!"
        });
        await user.save();
      }
      return res.status(200).json(user);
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
      return res.status(200).json(user);
    } catch (error) {
      console.error("Update Profile Error:", error);
      res.status(500).json({ error: "Profile update failed" });
    }
  }
}

module.exports = new AuthController();
