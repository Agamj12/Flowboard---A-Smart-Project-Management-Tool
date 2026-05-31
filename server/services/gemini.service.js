const { GoogleGenerativeAI } = require("@google/generative-ai");

/**
 * Gemini AI service layer.
 * Communicates with Google's Generative AI API using the gemini-1.5-flash model.
 */
class GeminiService {
  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
    } else {
      console.warn("WARNING: GEMINI_API_KEY is not defined. Ask AJ will run in simulated mode.");
    }
  }

  async generateResponse(message, context = {}) {
    if (!this.genAI) {
      return this.getSimulatedResponse(message, context);
    }

    try {
      const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const systemPrompt = `
You are "Ask AJ", a friendly, professional, helpful, and concise AI project management assistant for "Flowboard".
The currently logged-in user is: ${JSON.stringify(context.user || { name: "Guest" })}.

You have access to the following project management database context:
- Projects: ${JSON.stringify(context.projects || [])}
- Tasks: ${JSON.stringify(context.tasks || [])}
- Team Members: ${JSON.stringify(context.users || [])}

When responding:
1. Always be concise, polite, and productivity-focused.
2. If the user asks to perform an action (like creating a task, assigning a task, completing a task, or moving status), you must tell them you have done it, and you MUST append a structured JSON action block at the very end of your response inside [ACTION] and [/ACTION] tags so the system can execute it.
3. The ACTION block format must be:
   [ACTION] { "type": "CREATE_TASK" | "UPDATE_TASK" | "DELETE_TASK", "payload": { ... } } [/ACTION]

Examples:
- To create a task: [ACTION] { "type": "CREATE_TASK", "payload": { "title": "Frontend Testing", "due_date": "2026-06-02T00:00:00.000Z" } } [/ACTION]
- To assign a task: [ACTION] { "type": "UPDATE_TASK", "payload": { "id": 1003, "patch": { "assigned_to": 2 } } } [/ACTION]
- To change status: [ACTION] { "type": "UPDATE_TASK", "payload": { "id": 1004, "patch": { "status": "Done" } } } [/ACTION]

Current date/time is: ${new Date().toISOString()}.
User message: "${message}"
`;

      const result = await model.generateContent(systemPrompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error("Gemini API call failed, falling back to simulation:", error);
      return this.getSimulatedResponse(message, context);
    }
  }

  /**
   * Safe local fallback processor when API keys are absent or endpoints fail.
   */
  getSimulatedResponse(message, context) {
    const text = message.toLowerCase();
    const currentUser = context.user || { name: "Alex Morgan" };
    const tasks = context.tasks || [];
    const projects = context.projects || [];
    const users = context.users || [];

    // 1. Pending Tasks
    if (text.includes("pending tasks") || text.includes("my tasks")) {
      const myTasks = tasks.filter(t => t.assigned_to === currentUser.id && t.status !== "Done");
      if (myTasks.length === 0) {
        return "You have no pending tasks! Great job! 🎉";
      }
      const list = myTasks.map(t => `- **${t.title}** (Priority: ${t.priority}, Due: ${t.due_date ? t.due_date.slice(0,10) : "No date"})`).join("\n");
      return `Here are your pending tasks:\n${list}`;
    }

    // 2. Overdue Tasks
    if (text.includes("overdue")) {
      const now = new Date();
      const myOverdue = tasks.filter(t => {
        if (!t.due_date || t.status === "Done") return false;
        return new Date(t.due_date) < now;
      });
      if (myOverdue.length === 0) {
        return "Excellent! You don't have any overdue tasks. 👍";
      }
      const list = myOverdue.map(t => `- **${t.title}** (Overdue since: ${t.due_date.slice(0,10)})`).join("\n");
      return `You have ${myOverdue.length} overdue task(s):\n${list}`;
    }

    // 3. Work on today
    if (text.includes("today") || text.includes("work on")) {
      const myTasks = tasks.filter(t => t.assigned_to === currentUser.id && t.status !== "Done");
      if (myTasks.length === 0) {
        return "No pending tasks assigned to you. You could help team members or create a new project! 🚀";
      }
      const urgent = myTasks.sort((a,b) => (a.priority === "High" ? -1 : 1))[0];
      return `Today, I recommend working on:\n👉 **${urgent.title}**\nIt is marked as **${urgent.priority}** priority and is due on ${urgent.due_date ? urgent.due_date.slice(0,10) : "shortly"}.`;
    }

    // 4. Summarize project progress
    if (text.includes("summarize") || text.includes("progress") || text.includes("statistics")) {
      if (projects.length === 0) return "There are no projects currently in your workspace.";
      let summary = "Here is the summary of project progress:\n";
      projects.forEach(p => {
        const pTasks = tasks.filter(t => t.project_id === p.id);
        const done = pTasks.filter(t => t.status === "Done").length;
        const pct = pTasks.length ? Math.round((done / pTasks.length) * 100) : 0;
        summary += `- **${p.name}**: ${pct}% completed (${done}/${pTasks.length} tasks completed)\n`;
      });
      return summary;
    }

    // 5. Workload
    if (text.includes("member") || text.includes("assigned the most") || text.includes("workload")) {
      const counts = {};
      tasks.forEach(t => {
        if (t.assigned_to) {
          counts[t.assigned_to] = (counts[t.assigned_to] || 0) + 1;
        }
      });
      let maxCount = -1;
      let maxUserId = null;
      Object.keys(counts).forEach(uid => {
        if (counts[uid] > maxCount) {
          maxCount = counts[uid];
          maxUserId = Number(uid);
        }
      });
      const topUser = users.find(u => u.id === maxUserId);
      if (!topUser) return "No tasks are currently assigned to any team members.";
      return `**${topUser.name}** has the most assigned tasks with **${maxCount} tasks** currently on their plate.`;
    }

    // 6. Create Task Command
    if (text.includes("create a task called") || text.includes("create task")) {
      const match = message.match(/create\s+(?:a\s+)?task\s+called\s+["'](.+?)["'](?:\s+due\s+(.+?))?$/i);
      const title = match ? match[1] : "New AI Task";
      const dueStr = match && match[2] ? match[2].trim() : "tomorrow";
      
      const dueDate = new Date();
      if (dueStr === "tomorrow") dueDate.setDate(dueDate.getDate() + 1);
      
      const payload = {
        title,
        project_id: projects[0]?.id || 101,
        priority: "Medium",
        status: "Todo",
        due_date: dueDate.toISOString(),
      };

      return `I've created the task **"${title}"** for you! [ACTION] { "type": "CREATE_TASK", "payload": ${JSON.stringify(payload)} } [/ACTION]`;
    }

    // 7. Assign Task Command
    if (text.includes("assign")) {
      // e.g. Assign API documentation task to John
      const parts = message.split(/to/i);
      const taskPart = parts[0]?.replace(/assign/i, "").trim().replace(/['"]/g, "");
      const memberPart = parts[1]?.trim();

      const matchedTask = tasks.find(t => t.title.toLowerCase().includes(taskPart.toLowerCase()));
      const matchedMember = users.find(u => u.name.toLowerCase().includes(memberPart.toLowerCase()));

      if (matchedTask && matchedMember) {
        return `Sure! I've assigned **"${matchedTask.title}"** to **${matchedMember.name}**. [ACTION] { "type": "UPDATE_TASK", "payload": { "id": ${matchedTask.id}, "patch": { "assigned_to": ${matchedMember.id} } } } [/ACTION]`;
      }
      return "I couldn't identify the task or the team member. Please try specifying the exact names.";
    }

    // 8. Mark complete / Move status
    if (text.includes("complete") || text.includes("mark done") || text.includes("finish")) {
      const taskName = message.replace(/(mark|complete|finish|done|as|task|called|["'])/gi, "").trim();
      const matchedTask = tasks.find(t => t.title.toLowerCase().includes(taskName.toLowerCase()));
      if (matchedTask) {
        return `Task **"${matchedTask.title}"** has been marked as completed! [ACTION] { "type": "UPDATE_TASK", "payload": { "id": ${matchedTask.id}, "patch": { "status": "Done" } } } [/ACTION]`;
      }
    }

    if (text.includes("in progress") || text.includes("move")) {
      const matchedTask = tasks.find(t => text.includes(t.title.toLowerCase()));
      if (matchedTask) {
        return `Task **"${matchedTask.title}"** has been moved to **In Progress**! [ACTION] { "type": "UPDATE_TASK", "payload": { "id": ${matchedTask.id}, "patch": { "status": "In Progress" } } } [/ACTION]`;
      }
    }

    // Default
    return `I can help you manage projects and tasks. Try asking me:\n- *"Show my pending tasks"*\n- *"What should I work on today?"*\n- *"Summarize project progress"*\n- *"Create a task called 'API Review' due tomorrow"*`;
  }
}

module.exports = new GeminiService();
