const Comment = require("../models/Comment");
const Activity = require("../models/Activity");
const Notification = require("../models/Notification");

class WorkspaceController {
  // Comments
  async getComments(req, res) {
    try {
      const comments = await Comment.find().sort({ created_at: 1 });
      return res.status(200).json(comments);
    } catch (error) {
      console.error("Get Comments Error:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  }

  async addComment(req, res) {
    try {
      const { task_id, user_id, comment_text } = req.body;
      const id = Date.now() + Math.floor(Math.random() * 1000);

      const comment = new Comment({
        id,
        task_id: Number(task_id),
        user_id: Number(user_id),
        comment_text,
      });

      await comment.save();
      return res.status(201).json(comment);
    } catch (error) {
      console.error("Add Comment Error:", error);
      res.status(500).json({ error: "Failed to post comment" });
    }
  }

  // Activities
  async getActivities(req, res) {
    try {
      const activities = await Activity.find().sort({ created_at: -1 });
      return res.status(200).json(activities);
    } catch (error) {
      console.error("Get Activities Error:", error);
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  }

  async addActivity(req, res) {
    try {
      const { user_id, action, target, project_id } = req.body;
      const id = Date.now() + Math.floor(Math.random() * 1000);

      const activity = new Activity({
        id,
        user_id: Number(user_id),
        action,
        target,
        project_id: project_id ? Number(project_id) : null,
      });

      await activity.save();
      return res.status(201).json(activity);
    } catch (error) {
      console.error("Add Activity Error:", error);
      res.status(500).json({ error: "Failed to create activity log" });
    }
  }

  // Notifications
  async getNotifications(req, res) {
    try {
      const userId = Number(req.query.userId);
      if (!userId) return res.status(400).json({ error: "User ID is required" });

      const notifications = await Notification.find({ user_id: userId }).sort({ created_at: -1 });
      return res.status(200).json(notifications);
    } catch (error) {
      console.error("Get Notifications Error:", error);
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  }

  async markAllRead(req, res) {
    try {
      const userId = Number(req.body.userId);
      if (!userId) return res.status(400).json({ error: "User ID is required" });

      await Notification.updateMany({ user_id: userId }, { is_read: true });
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error("Mark All Read Error:", error);
      res.status(500).json({ error: "Failed to mark notifications read" });
    }
  }

  async markRead(req, res) {
    try {
      const id = Number(req.params.id);
      await Notification.findOneAndUpdate({ id }, { is_read: true });
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error("Mark Read Error:", error);
      res.status(500).json({ error: "Failed to update notification" });
    }
  }
}

module.exports = new WorkspaceController();
