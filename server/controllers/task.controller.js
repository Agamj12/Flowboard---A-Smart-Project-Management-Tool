const Task = require("../models/Task");
const ProjectMember = require("../models/ProjectMember");
const Comment = require("../models/Comment");

class TaskController {
  async getTasks(req, res) {
    try {
      const userId = Number(req.query.userId);
      const projectId = req.query.projectId ? Number(req.query.projectId) : null;

      if (!userId) return res.status(400).json({ error: "User ID is required" });

      if (projectId) {
        const tasks = await Task.find({ project_id: projectId }).sort({ created_at: -1 });
        return res.status(200).json(tasks);
      }

      // If no project ID is specified, load all tasks across projects user is member of
      const memberships = await ProjectMember.find({ user_id: userId });
      const projectIds = memberships.map((m) => m.project_id);

      const tasks = await Task.find({ project_id: { $in: projectIds } }).sort({ created_at: -1 });
      return res.status(200).json(tasks);
    } catch (error) {
      console.error("Get Tasks Error:", error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  }

  async createTask(req, res) {
    try {
      const { title, description, project_id, priority, status, assigned_to, due_date, labels } = req.body;
      const id = Date.now() + Math.floor(Math.random() * 1000);

      const task = new Task({
        id,
        project_id: Number(project_id),
        title,
        description: description || "",
        priority: priority || "Medium",
        status: status || "Todo",
        assigned_to: assigned_to ? Number(assigned_to) : null,
        due_date,
        labels: labels || [],
        attachments: []
      });

      await task.save();
      return res.status(201).json(task);
    } catch (error) {
      console.error("Create Task Error:", error);
      res.status(500).json({ error: "Failed to create task" });
    }
  }

  async updateTask(req, res) {
    try {
      const { id } = req.params;
      const patch = req.body;
      
      if (patch.project_id) patch.project_id = Number(patch.project_id);
      if (patch.assigned_to !== undefined) {
        patch.assigned_to = patch.assigned_to ? Number(patch.assigned_to) : null;
      }

      const task = await Task.findOneAndUpdate(
        { id: Number(id) },
        { ...patch, updated_at: Date.now() },
        { new: true }
      );

      if (!task) return res.status(404).json({ error: "Task not found" });
      return res.status(200).json(task);
    } catch (error) {
      console.error("Update Task Error:", error);
      res.status(500).json({ error: "Failed to update task" });
    }
  }

  async deleteTask(req, res) {
    try {
      const { id } = req.params;
      const taskId = Number(id);

      await Task.deleteOne({ id: taskId });
      await Comment.deleteMany({ task_id: taskId });

      return res.status(200).json({ success: true, message: "Task deleted successfully" });
    } catch (error) {
      console.error("Delete Task Error:", error);
      res.status(500).json({ error: "Failed to delete task" });
    }
  }
}

module.exports = new TaskController();
