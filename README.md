# 🚀 Flowboard — A Smart Project Management Tool

**Flowboard** is a modern, full-stack project management and team collaboration platform built with **React**, **Node.js/Express**, **MongoDB (Mongoose)**, and **Socket.IO**. It features interactive Kanban boards, real-time multi-client synchronization, an AI-powered assistant ("Ask AJ"), responsive analytics dashboards, and a premium glassmorphism UI with dark/light theme support.

> Designed and developed by **Agam Jain** as a full-stack capstone project.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| **Kanban Board** | Drag-and-drop task management across Todo, In Progress, and Done columns with priority tags, assignee avatars, and deadline indicators. |
| **MongoDB Database** | Full CRUD persistence using Mongoose ODM connected to MongoDB Atlas cloud. All projects, tasks, comments, activities, and notifications are stored in the database. |
| **Real-Time Sync** | Socket.IO client-server integration broadcasts workspace changes (task creation, status moves, assignments) instantly across all connected browser sessions. |
| **"Ask AJ" AI Assistant** | A floating chatbot powered by Google Gemini API that answers workspace queries and executes live task mutations via natural language. Features automatic offline NLP fallback. |
| **Task Attachments** | Upload, preview, download, and delete project files (PDF, PNG, CSV, XLSX) with visual file-type indicators and badge counts on task cards. |
| **Analytics Dashboard** | Interactive project metrics and charts (tasks completed, due dates, project progress) rendered with Recharts. |
| **Team Management** | Invite members via email, assign roles (Admin/Member), and manage project access control. |
| **User Authentication** | Login/Register system with profile management. User data is persisted in MongoDB. |
| **Dark & Light Themes** | Premium HSL-based color systems with smooth theme toggling. |
| **Hybrid Offline Mode** | The frontend gracefully falls back to localStorage mock data if the backend API or database is unavailable, ensuring the app never crashes. |
| **Single-File Build** | Production builds compile into a single self-contained HTML file for offline portability via `vite-plugin-singlefile`. |

---

## 🏗️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 19 | UI component library |
| TypeScript | Type-safe development |
| Vite 7 | Build tool & dev server |
| Tailwind CSS 4 | Utility-first styling |
| Framer Motion | Animations & transitions |
| Recharts | Data visualization & charts |
| Axios | HTTP API client |
| Socket.IO Client | Real-time WebSocket communication |
| React Router v7 | Client-side routing |
| @dnd-kit | Drag-and-drop Kanban interactions |
| React Hot Toast | Notification toasts |

### Backend
| Technology | Purpose |
|---|---|
| Node.js | Server runtime |
| Express.js | REST API framework |
| Mongoose 8 | MongoDB ODM (Object Document Mapper) |
| Socket.IO | Real-time WebSocket server |
| Google Generative AI SDK | Gemini API for AI assistant |
| dotenv | Environment variable management |
| CORS | Cross-origin resource sharing |

### Database
| Technology | Purpose |
|---|---|
| MongoDB Atlas | Cloud-hosted NoSQL database |

---

## 📂 Project Structure

```
flowboard/
├── dist/                              # Compiled production bundle
├── server/                            # Node.js/Express backend
│   ├── config/
│   │   └── db.js                      # Mongoose connection to MongoDB Atlas
│   ├── controllers/
│   │   ├── ai.controller.js           # AI chat request handler
│   │   ├── auth.controller.js         # Login, register, profile update
│   │   ├── project.controller.js      # Project CRUD & member management
│   │   ├── task.controller.js         # Task CRUD & status transitions
│   │   └── workspace.controller.js    # Comments, activities, notifications
│   ├── models/
│   │   ├── User.js                    # User schema
│   │   ├── Project.js                 # Project schema
│   │   ├── ProjectMember.js           # Project membership & roles
│   │   ├── Task.js                    # Task schema (with attachments)
│   │   ├── Comment.js                 # Task comment schema
│   │   ├── Activity.js                # Activity audit log schema
│   │   └── Notification.js            # Notification schema
│   ├── routes/
│   │   ├── ai.routes.js               # /api/ai endpoints
│   │   ├── auth.routes.js             # /api/auth endpoints
│   │   ├── project.routes.js          # /api/projects endpoints
│   │   ├── task.routes.js             # /api/tasks endpoints
│   │   └── workspace.routes.js        # /api/workspace endpoints
│   ├── services/
│   │   └── gemini.service.js          # Google Gemini API connector & simulator
│   ├── .env                           # Environment variables (gitignored)
│   ├── package.json                   # Backend dependencies
│   └── server.js                      # Express app entry + Socket.IO setup
├── src/                               # React frontend
│   ├── components/
│   │   ├── AskAJChat.tsx              # AI assistant chat panel
│   │   ├── AskAJFloatingButton.tsx    # Floating toggle button for AI assistant
│   │   ├── Avatar.tsx                 # User avatar component
│   │   ├── Badge.tsx                  # Status/priority badge
│   │   ├── Button.tsx                 # Reusable button component
│   │   ├── KanbanBoard.tsx            # Drag-and-drop Kanban board
│   │   ├── ProjectCreateModal.tsx     # New project creation dialog
│   │   ├── Sidebar.tsx                # Navigation sidebar
│   │   ├── TaskCard.tsx               # Individual task card
│   │   ├── TaskCreateModal.tsx        # New task creation dialog
│   │   ├── TaskDetailsModal.tsx       # Task detail view with comments & attachments
│   │   └── Topbar.tsx                 # Top navigation bar with search
│   ├── contexts/
│   │   ├── AppContext.tsx             # Global state + MongoDB API sync + Socket.IO client
│   │   ├── AuthContext.tsx            # Authentication state + backend API integration
│   │   └── AskAJProvider.tsx          # AI assistant state & NLP command parser
│   ├── data/
│   │   └── mockData.ts               # Offline fallback mock data
│   ├── layouts/
│   │   └── AppLayout.tsx              # App shell with sidebar, topbar, and AI assistant
│   ├── pages/
│   │   ├── app/
│   │   │   ├── Dashboard.tsx          # Analytics dashboard
│   │   │   ├── ProjectBoard.tsx       # Kanban board view for a project
│   │   │   ├── ProjectsPage.tsx       # All projects listing
│   │   │   ├── Settings.tsx           # User settings & profile management
│   │   │   └── TeamPage.tsx           # Team members overview
│   │   └── auth/
│   │       └── LoginPage.tsx          # Login & registration page
│   ├── services/
│   │   └── api.ts                     # Axios HTTP client with interceptors
│   ├── types/
│   │   └── index.ts                   # TypeScript type definitions
│   ├── App.tsx                        # Route configuration
│   ├── index.css                      # Global styles & Tailwind directives
│   └── main.tsx                       # React DOM entry point
├── .gitignore                         # Git ignore rules
├── package.json                       # Frontend dependencies & scripts
├── tsconfig.json                      # TypeScript configuration
├── vite.config.ts                     # Vite bundler config with API proxy
└── README.md                          # This file
```

---

## 🛠️ Requirements

- **Node.js** v20.19+ or v22.12+
- **npm** v9+
- **MongoDB Atlas** account (free tier) — or a local MongoDB instance
- **Google Gemini API Key** *(optional, for live AI assistant responses)*

---

## ⚡ Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Agamj12/Flowboard---A-Smart-Project-Management-Tool.git
cd Flowboard---A-Smart-Project-Management-Tool
```

### 2. Frontend Setup

```bash
# Install frontend dependencies
npm install

# Start the development server
npm run dev
```

The frontend runs at **http://localhost:5173**.

### 3. Backend Setup

```bash
# Navigate to the server directory
cd server

# Install backend dependencies
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `server/` directory:

```env
# MongoDB Atlas connection string
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/flowboard?retryWrites=true&w=majority

# (Optional) Google Gemini API Key for live AI responses
GEMINI_API_KEY=your_gemini_api_key_here

# Backend server port
PORT=5000
```

> **How to get your MongoDB Atlas URI:**
> 1. Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) and create a free cluster.
> 2. Go to **Security → Database Access** and create a database user.
> 3. Go to **Security → Network Access** and allow access from anywhere (`0.0.0.0/0`).
> 4. Click **Connect** on your cluster → Choose **Drivers** → Copy the connection string.
> 5. Replace `<username>` and `<password>` with your database user credentials.

### 5. Start the Backend Server

```bash
npm run dev
```

The backend runs at **http://localhost:5000**. You should see:

```
Ask AJ Backend is running on port 5000
MongoDB Connected: ac-xxxxxxx-shard-00-01.xxxxx.mongodb.net
```

---

## 🗄️ API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login with email (auto-registers new users) |
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/update` | Update user profile |

### Projects (`/api/projects`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects?userId=` | Get all projects for a user |
| POST | `/api/projects` | Create a new project |
| PUT | `/api/projects/:id` | Update a project |
| DELETE | `/api/projects/:id` | Delete a project and its tasks |
| POST | `/api/projects/:id/members` | Add a member to a project |
| GET | `/api/projects/:id/members` | Get all members of a project |

### Tasks (`/api/tasks`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks?userId=` | Get all tasks across user's projects |
| GET | `/api/tasks?userId=&projectId=` | Get tasks for a specific project |
| POST | `/api/tasks` | Create a new task |
| PUT | `/api/tasks/:id` | Update a task (status, priority, assignee, etc.) |
| DELETE | `/api/tasks/:id` | Delete a task and its comments |

### Workspace (`/api/workspace`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/workspace/comments` | Get all comments |
| POST | `/api/workspace/comments` | Add a comment to a task |
| GET | `/api/workspace/activities` | Get activity feed |
| POST | `/api/workspace/activities` | Log an activity |
| GET | `/api/workspace/notifications?userId=` | Get notifications for a user |
| PUT | `/api/workspace/notifications/read-all` | Mark all notifications as read |
| PUT | `/api/workspace/notifications/:id/read` | Mark a single notification as read |

### AI Assistant (`/api/ai`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/chat` | Send a message to the AI assistant |

---

## 📦 Production Build

To compile the frontend into a single self-contained HTML file:

```bash
npm run build
```

Output: `dist/index.html` — a portable, standalone bundle ready for deployment to Vercel, Netlify, or any static hosting provider.

---

## 🌐 Deployment

### Frontend (Vercel)
1. Push code to GitHub.
2. Connect the repository to [Vercel](https://vercel.com).
3. Set the build command to `npm run build` and output directory to `dist`.

### Backend (Render)
1. Push code to GitHub.
2. Create a new **Web Service** on [Render](https://render.com).
3. Set the root directory to `server`, build command to `npm install`, and start command to `npm start`.
4. Add environment variables: `MONGODB_URI`, `GEMINI_API_KEY`, `PORT`.

---

## 🧠 Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                   Frontend (React)                   │
│  ┌──────────┐  ┌──────────┐  ┌───────────────────┐  │
│  │ AuthCtx  │  │ AppCtx   │  │  AskAJ Provider   │  │
│  │ (Login)  │  │ (State)  │  │  (AI Commands)    │  │
│  └────┬─────┘  └────┬─────┘  └────────┬──────────┘  │
│       │              │                 │              │
│       └──────────────┼─────────────────┘              │
│                      │ Axios HTTP + Socket.IO Client  │
└──────────────────────┼────────────────────────────────┘
                       │
              ┌────────▼────────┐
              │  Vite Dev Proxy  │  (localhost:5173 → :5000)
              └────────┬────────┘
                       │
┌──────────────────────┼────────────────────────────────┐
│              Backend (Express + Socket.IO)             │
│  ┌──────────┐  ┌──────────┐  ┌───────────────────┐   │
│  │ Auth API │  │ CRUD API │  │  Gemini AI API    │   │
│  │ /auth/*  │  │ /projects│  │  /ai/chat         │   │
│  │          │  │ /tasks/* │  │                    │   │
│  └────┬─────┘  └────┬─────┘  └────────┬──────────┘   │
│       │              │                 │              │
│       └──────────────┼─────────────────┘              │
│                      │ Mongoose ODM                   │
└──────────────────────┼────────────────────────────────┘
                       │
              ┌────────▼────────┐
              │  MongoDB Atlas   │
              │  (Cloud DB)      │
              └─────────────────┘
```

---

## 👤 Author

**Agam Jain**
- GitHub: [@Agamj12](https://github.com/Agamj12)

---

## 📄 License

This project is licensed under the ISC License.
