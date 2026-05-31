const Project = require("../models/Project");
const ProjectMember = require("../models/ProjectMember");
const Task = require("../models/Task");
const User = require("../models/User");

class ProjectController {
  async getProjects(req, res) {
    try {
      const userId = Number(req.query.userId);
      if (!userId) return res.status(400).json({ error: "User ID is required" });

      // Find project IDs where the user is a member
      const memberships = await ProjectMember.find({ user_id: userId });
      const projectIds = memberships.map((m) => m.project_id);

      const projects = await Project.find({ id: { $in: projectIds } }).sort({ created_at: -1 });
      return res.status(200).json(projects);
    } catch (error) {
      console.error("Get Projects Error:", error);
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  }

  async createProject(req, res) {
    try {
      const { name, description, owner_id, color, icon } = req.body;
      const id = Date.now() + Math.floor(Math.random() * 1000);

      const project = new Project({
        id,
        name: name || "Untitled Project",
        description: description || "",
        owner_id: Number(owner_id),
        color,
        icon,
      });

      await project.save();

      // Automatically add owner as Admin member of the project
      const member = new ProjectMember({
        project_id: id,
        user_id: Number(owner_id),
        role: "Admin",
      });
      await member.save();

      return res.status(201).json(project);
    } catch (error) {
      console.error("Create Project Error:", error);
      res.status(500).json({ error: "Failed to create project" });
    }
  }

  async updateProject(req, res) {
    try {
      const { id } = req.params;
      const { name, description, color, icon } = req.body;

      const project = await Project.findOneAndUpdate(
        { id: Number(id) },
        { name, description, color, icon },
        { new: true }
      );

      if (!project) return res.status(404).json({ error: "Project not found" });
      return res.status(200).json(project);
    } catch (error) {
      console.error("Update Project Error:", error);
      res.status(500).json({ error: "Failed to update project" });
    }
  }

  async deleteProject(req, res) {
    try {
      const { id } = req.params;
      const projectId = Number(id);

      await Project.deleteOne({ id: projectId });
      await ProjectMember.deleteMany({ project_id: projectId });
      await Task.deleteMany({ project_id: projectId });

      return res.status(200).json({ success: true, message: "Project deleted successfully" });
    } catch (error) {
      console.error("Delete Project Error:", error);
      res.status(500).json({ error: "Failed to delete project" });
    }
  }

  async addMember(req, res) {
    try {
      const projectId = Number(req.params.id);
      const { email, role } = req.body;

      const user = await User.findOne({ email: email.trim().toLowerCase() });
      if (!user) {
        return res.status(404).json({ error: "No user found with that email address." });
      }

      // Check if already a member
      const exists = await ProjectMember.findOne({ project_id: projectId, user_id: user.id });
      if (exists) {
        return res.status(400).json({ error: "User is already a member of this project" });
      }

      const membership = new ProjectMember({
        project_id: projectId,
        user_id: user.id,
        role: role || "Member",
      });
      await membership.save();

      return res.status(201).json({ success: true, user, role: membership.role });
    } catch (error) {
      console.error("Add Member Error:", error);
      res.status(500).json({ error: "Failed to add member to project" });
    }
  }

  async getMembers(req, res) {
    try {
      const projectId = Number(req.params.id);
      const memberships = await ProjectMember.find({ project_id: projectId });
      const userIds = memberships.map((m) => m.user_id);
      const users = await User.find({ id: { $in: userIds } });
      
      const response = users.map(u => {
        const match = memberships.find(m => m.user_id === u.id);
        return {
          id: u.id,
          name: u.name,
          email: u.email,
          avatar: u.avatar,
          role: match ? match.role : "Member"
        };
      });

      return res.status(200).json(response);
    } catch (error) {
      console.error("Get Members Error:", error);
      res.status(500).json({ error: "Failed to fetch members" });
    }
  }
}

module.exports = new ProjectController();
