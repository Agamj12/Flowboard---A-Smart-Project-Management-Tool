const geminiService = require("../services/gemini.service");

/**
 * Controller for AI assistance endpoints.
 */
class AIController {
  async chat(req, res) {
    try {
      const { message, context } = req.body;

      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message is required and must be a string." });
      }

      // Generate context-aware response using Gemini API
      const reply = await geminiService.generateResponse(message, context || {});

      // Simulate a real-time push update via socket (if sockets were attached to server)
      if (req.io) {
        req.io.emit("ai_message_processed", { reply, at: new Date().toISOString() });
      }

      return res.status(200).json({ reply });
    } catch (error) {
      console.error("AI Controller Error:", error);
      return res.status(500).json({ error: "An error occurred while generating the AI response." });
    }
  }
}

module.exports = new AIController();
