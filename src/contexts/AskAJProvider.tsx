import React, { createContext, useContext, useState, useEffect } from "react";
import { useApp } from "./AppContext";
import { useAuth } from "./AuthContext";
import api from "../services/api";
import toast from "react-hot-toast";

export interface ChatMessage {
  id: string;
  sender: "user" | "aj";
  text: string;
  timestamp: string;
}

interface AskAJContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  messages: ChatMessage[];
  isThinking: boolean;
  sendMessage: (text: string) => Promise<void>;
  clearHistory: () => void;
}

const AskAJContext = createContext<AskAJContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = "fb_ask_aj_history";

export const AskAJProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { tasks, projects, users, createTask, updateTask } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);

  // Load chat history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        setMessages(JSON.parse(stored));
      } else {
        // Set default welcome message
        setMessages([
          {
            id: "welcome",
            sender: "aj",
            text: `Hi! I'm Ask AJ 👋\n\nI can help you manage projects, track deadlines, create tasks, summarize progress, and answer questions about your workspace.\n\nHow can I help you today?`,
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    } catch {
      /* ignore */
    }
  }, []);

  // Save chat history to localStorage
  const saveHistory = (newMsgs: ChatMessage[]) => {
    setMessages(newMsgs);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newMsgs));
    } catch {
      /* ignore */
    }
  };

  const clearHistory = () => {
    const defaultWelcome: ChatMessage[] = [
      {
        id: "welcome",
        sender: "aj",
        text: `Hi! I'm Ask AJ 👋\n\nI can help you manage projects, track deadlines, create tasks, summarize progress, and answer questions about your workspace.\n\nHow can I help you today?`,
        timestamp: new Date().toISOString(),
      },
    ];
    saveHistory(defaultWelcome);
    toast.success("Chat history cleared");
  };

  // Helper: Client-side NLP parsing and execution
  const processLocalQuery = (query: string): { reply: string; action?: any } => {
    const text = query.toLowerCase().trim();
    const now = new Date();

    // A. Greetings
    if (
      text === "hi" ||
      text === "hello" ||
      text === "hey" ||
      text === "hii" ||
      text === "hi there" ||
      text === "greetings" ||
      text === "yo"
    ) {
      return {
        reply: `Hi ${user?.name ? user.name.split(" ")[0] : ""}! I'm Ask AJ 👋\n\nHow can I help you manage your projects, tasks, or deadlines today?`,
      };
    }

    // B. Capability / Help
    if (
      text.includes("who are you") ||
      text.includes("what are you") ||
      text.includes("what can you do") ||
      text.includes("help")
    ) {
      return {
        reply: `I'm **Ask AJ**, your intelligent project assistant. I can help you coordinate tasks and analyze workspace productivity! You can ask me to:\n\n- 📋 **Show tasks**: *"Show my pending tasks"*, *"What should I work on today?"*, *"Upcoming deadlines"*\n- 📈 **Summarize progress**: *"Summarize project progress"*, *"Show project statistics"*\n- 🛠️ **Manage tasks**: *"Create a task called Frontend Design"*, *"Assign task to Priya"*, *"Mark Dashboard Design as completed"*\n- 💡 **Workload insights**: *"Team workload"*, *"Productivity tips"*\n\nHow can I assist you right now?`,
      };
    }

    // C. Thank you / Closures
    if (
      text.includes("thanks") ||
      text.includes("thank you") ||
      text.includes("bye") ||
      text.includes("goodbye")
    ) {
      return {
        reply: "You're very welcome! Let me know if there's anything else I can do to keep your team productive. Happy organizing! 🚀",
      };
    }

    // D. Deadlines
    if (text.includes("deadline") || text.includes("deadlines")) {
      const myTasks = tasks.filter((t) => t.assigned_to === user?.id && t.status !== "Done" && t.due_date);
      if (myTasks.length === 0) {
        return { reply: "You don't have any upcoming task deadlines. Excellent work! 🌟" };
      }
      const sorted = [...myTasks].sort((a, b) => new Date(a.due_date || "").getTime() - new Date(b.due_date || "").getTime());
      const list = sorted.map(t => `- **${t.title}**: due on ${t.due_date ? t.due_date.slice(0, 10) : "No date"}`).join("\n");
      return { reply: `Here are your upcoming deadlines:\n\n${list}` };
    }

    // 1. Pending Tasks
    if (text.includes("pending tasks") || text.includes("my tasks") || text.includes("show my tasks")) {
      const myTasks = tasks.filter((t) => t.assigned_to === user?.id && t.status !== "Done");
      if (myTasks.length === 0) {
        return { reply: "You have no pending tasks! Great job! 🎉" };
      }
      const list = myTasks
        .map(
          (t) =>
            `- **${t.title}** (Priority: ${t.priority}, Due: ${
              t.due_date ? t.due_date.slice(0, 10) : "No date"
            })`
        )
        .join("\n");
      return { reply: `You currently have **${myTasks.length} pending tasks**:\n\n${list}` };
    }

    // 2. Overdue Tasks
    if (text.includes("overdue")) {
      const myOverdue = tasks.filter((t) => {
        if (!t.due_date || t.status === "Done") return false;
        return new Date(t.due_date) < now;
      });
      if (myOverdue.length === 0) {
        return { reply: "Excellent! You don't have any overdue tasks right now. 👍" };
      }
      const list = myOverdue
        .map((t) => `- **${t.title}** (Overdue since: ${t.due_date.slice(0, 10)})`)
        .join("\n");
      return { reply: `⚠️ You have **${myOverdue.length} overdue tasks**:\n\n${list}` };
    }

    // 3. Work Recommendation
    if (text.includes("today") || text.includes("work on")) {
      const myTasks = tasks.filter((t) => t.assigned_to === user?.id && t.status !== "Done");
      if (myTasks.length === 0) {
        return { reply: "No pending tasks assigned to you today. You can create a new task or check on other team members! 🚀" };
      }
      // Prioritize High priority, then due date
      const sorted = [...myTasks].sort((a, b) => {
        if (a.priority === "High" && b.priority !== "High") return -1;
        if (b.priority === "High" && a.priority !== "High") return 1;
        return new Date(a.due_date || "").getTime() - new Date(b.due_date || "").getTime();
      });
      const urgent = sorted[0];
      return {
        reply: `Today, I recommend working on:\n\n👉 **${urgent.title}**\nPriority: **${
          urgent.priority
        }**\nDue Date: ${urgent.due_date ? urgent.due_date.slice(0, 10) : "No date"}\n\nLet's get this completed!`,
      };
    }

    // 4. Summarize Project Progress
    if (text.includes("summarize") || text.includes("progress")) {
      if (projects.length === 0) {
        return { reply: "There are no projects in your workspace." };
      }
      let summary = "Here is the summary of project progress:\n\n";
      projects.forEach((p) => {
        const pTasks = tasks.filter((t) => t.project_id === p.id);
        const done = pTasks.filter((t) => t.status === "Done").length;
        const pct = pTasks.length ? Math.round((done / pTasks.length) * 100) : 0;
        summary += `- **${p.name}**: **${pct}%** completed (${done}/${pTasks.length} tasks done)\n`;
      });
      return { reply: summary };
    }

    // 5. Workload / Team member tasks
    if (text.includes("member") || text.includes("most tasks") || text.includes("workload")) {
      const counts: Record<number, number> = {};
      tasks.forEach((t) => {
        if (t.assigned_to) {
          counts[t.assigned_to] = (counts[t.assigned_to] || 0) + 1;
        }
      });
      let maxCount = -1;
      let maxUserId: number | null = null;
      Object.keys(counts).forEach((uid) => {
        const numId = Number(uid);
        if (counts[numId] > maxCount) {
          maxCount = counts[numId];
          maxUserId = numId;
        }
      });
      const topUser = users.find((u) => u.id === maxUserId);
      if (!topUser) {
        return { reply: "No tasks are currently assigned to any team members." };
      }
      return {
        reply: `**${topUser.name}** currently has the highest workload with **${maxCount} assigned tasks**.`,
      };
    }

    // 6. Project Statistics
    if (text.includes("statistics") || text.includes("stats")) {
      const todo = tasks.filter((t) => t.status === "Todo").length;
      const inProgress = tasks.filter((t) => t.status === "In Progress").length;
      const done = tasks.filter((t) => t.status === "Done").length;
      return {
        reply: `Workspace Task Statistics:\n\n📋 **Todo**: ${todo}\n⏳ **In Progress**: ${inProgress}\n✅ **Done**: ${done}\n\nTotal tasks: **${tasks.length}** across **${projects.length}** active projects.`,
      };
    }

    // 7. Create Task Command
    // e.g. Create a task called "Frontend Testing" due tomorrow
    if (text.includes("create a task") || text.includes("create task")) {
      const match = query.match(/create\s+(?:a\s+)?task\s+called\s+["'](.+?)["'](?:\s+due\s+(.+?))?$/i);
      const title = match ? match[1] : null;
      const dueStr = match && match[2] ? match[2].trim() : "tomorrow";

      if (title) {
        const dueDate = new Date();
        if (dueStr === "tomorrow") dueDate.setDate(dueDate.getDate() + 1);
        else if (dueStr === "today") dueDate.setDate(dueDate.getDate());

        return {
          reply: `I have successfully created the task **"${title}"** for you, due on ${dueDate.toLocaleDateString()}.`,
          action: {
            type: "CREATE_TASK",
            payload: {
              title,
              project_id: projects[0]?.id || 101,
              priority: "Medium",
              status: "Todo",
              due_date: dueDate.toISOString(),
            },
          },
        };
      }
    }

    // 8. Assign Task Command
    // e.g. Assign API documentation task to Priya
    if (text.includes("assign")) {
      const parts = query.split(/to/i);
      const taskName = parts[0]?.replace(/assign/i, "").trim().replace(/['"]/g, "");
      const memberName = parts[1]?.trim();

      if (taskName && memberName) {
        const matchedTask = tasks.find((t) => t.title.toLowerCase().includes(taskName.toLowerCase()));
        const matchedMember = users.find((u) => u.name.toLowerCase().includes(memberName.toLowerCase()));

        if (matchedTask && matchedMember) {
          return {
            reply: `I've assigned the task **"${matchedTask.title}"** to **${matchedMember.name}**.`,
            action: {
              type: "UPDATE_TASK",
              payload: {
                id: matchedTask.id,
                patch: { assigned_to: matchedMember.id },
              },
            },
          };
        }
      }
    }

    // 9. Mark task completed
    // e.g. Mark Dashboard Design as completed
    if (
      text.includes("complete") ||
      text.includes("mark done") ||
      text.includes("mark dashboard design as completed") ||
      text.includes("finish")
    ) {
      const taskName = query.replace(/(mark|complete|finish|done|as|task|called|["'])/gi, "").trim();
      const matchedTask = tasks.find((t) => t.title.toLowerCase().includes(taskName.toLowerCase()));
      if (matchedTask) {
        return {
          reply: `I have marked the task **"${matchedTask.title}"** as completed!`,
          action: {
            type: "UPDATE_TASK",
            payload: {
              id: matchedTask.id,
              patch: { status: "Done" },
            },
          },
        };
      }
    }

    // 10. Move task
    // e.g. Move Login Task to In Progress
    if (text.includes("in progress") || text.includes("move")) {
      const taskName = query.replace(/(move|to|in progress|todo|done|task|["'])/gi, "").trim();
      const matchedTask = tasks.find((t) => t.title.toLowerCase().includes(taskName.toLowerCase()));
      
      let status: "Todo" | "In Progress" | "Done" = "In Progress";
      if (text.includes("todo")) status = "Todo";
      if (text.includes("done") || text.includes("completed")) status = "Done";

      if (matchedTask) {
        return {
          reply: `Moved the task **"${matchedTask.title}"** to **${status}**.`,
          action: {
            type: "UPDATE_TASK",
            payload: {
              id: matchedTask.id,
              patch: { status },
            },
          },
        };
      }
    }

    // Default productivity tip / help
    if (text.includes("productivity") || text.includes("tips") || text.includes("tip")) {
      const tips = [
        "Focus on one high-priority task at a time. Multi-tasking lowers cognitive focus.",
        "Keep your Kanban board updated in real-time so your team is always in sync.",
        "Use the Pomodoro technique: 25 minutes of focused work, followed by a 5-minute break.",
        "Clear task descriptions and checklists reduce friction and increase completion rates.",
      ];
      const randomTip = tips[Math.floor(Math.random() * tips.length)];
      return { reply: `💡 **Productivity Tip**:\n\n${randomTip}` };
    }

    return {
      reply: `I'm not sure how to process that request. You can try asking:\n- *"Show my pending tasks"*\n- *"What should I work on today?"*\n- *"Summarize project progress"*\n- *"Create a task called 'Write Tests' due tomorrow"*`,
    };
  };

  const handleExecutedAction = (action: any) => {
    if (!action || !action.type) return;

    try {
      if (action.type === "CREATE_TASK") {
        createTask(action.payload);
      } else if (action.type === "UPDATE_TASK") {
        const { id, patch } = action.payload;
        updateTask(id, patch);
      }
    } catch (err) {
      console.error("Failed to execute AI action:", err);
    }
  };

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text,
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = [...messages, userMsg];
    saveHistory(updatedMessages);
    setIsThinking(true);

    try {
      // 1. Try hitting the real backend API
      const response = await api.post("/ai/chat", {
        message: text,
        context: {
          user,
          tasks,
          projects,
          users,
        },
      });

      let reply = response.data.reply;

      // Extract actions from response if present
      const actionMatch = reply.match(/\[ACTION\]\s*(\{.+?\})\s*\[\/ACTION\]/);
      if (actionMatch && actionMatch[1]) {
        const actionObj = JSON.parse(actionMatch[1]);
        handleExecutedAction(actionObj);
        reply = reply.replace(/\[ACTION\].+?\[\/ACTION\]/g, "").trim();
      }

      const ajMsg: ChatMessage = {
        id: `aj-${Date.now()}`,
        sender: "aj",
        text: reply,
        timestamp: new Date().toISOString(),
      };

      saveHistory([...updatedMessages, ajMsg]);
    } catch (error) {
      // 2. Fall back to smart client-side local NLP simulator
      console.warn("Backend unavailable, using local NLP simulator:", error);
      
      await new Promise((r) => setTimeout(r, 750)); // natural thinking delay

      const result = processLocalQuery(text);
      if (result.action) {
        handleExecutedAction(result.action);
      }

      const ajMsg: ChatMessage = {
        id: `aj-${Date.now()}`,
        sender: "aj",
        text: result.reply,
        timestamp: new Date().toISOString(),
      };

      saveHistory([...updatedMessages, ajMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <AskAJContext.Provider
      value={{
        isOpen,
        setIsOpen,
        messages,
        isThinking,
        sendMessage,
        clearHistory,
      }}
    >
      {children}
    </AskAJContext.Provider>
  );
};

export const useAskAJ = () => {
  const ctx = useContext(AskAJContext);
  if (!ctx) throw new Error("useAskAJ must be used inside AskAJProvider");
  return ctx;
};
