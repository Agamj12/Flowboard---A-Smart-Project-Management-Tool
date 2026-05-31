# Flowboard - Work, Beautifully.

Flowboard is a professional, full-stack project management and collaboration tool designed with sleek aesthetics, glassmorphism, responsive dashboards, and interactive Kanban task management.

---

## 🚀 Key Features

*   **Interactive Kanban Board**: Fully draggable columns (Todo, In Progress, Done) with priority tags, assignee cards, and deadline warnings.
*   **Task Attachments**: Upload, list, preview, download, and delete project files (including `.pdf`, `.png`, `.csv`, and `.xls`/`.xlsx` formats) with visual file-type indicators and task card count badges.
*   **"Ask AJ" AI Assistant**: A floating, context-aware chatbot helper that answers workspace questions and processes real-time task mutations (creating tasks, changing priority, shifting columns, assigning members) via natural language. Supports both backend Gemini integration and automatic offline NLP fallback.
*   **Analytics Dashboard**: Visual project metrics (tasks completed, due dates, project count) using responsive Recharts diagrams.
*   **Aesthetic Themes**: Sleek dark and light mode designs utilizing tailored HSL color systems.

---

## 📂 Project Structure

```
├── dist/                          # Compiled production bundles
├── server/                        # Node.js backend environment
│   ├── controllers/
│   │   └── ai.controller.js       # Express routes handler for AI chat requests
│   ├── routes/
│   │   └── ai.routes.js           # Express routers mapping endpoints
│   ├── services/
│   │   └── gemini.service.js      # Google Gemini API model connector & simulator
│   ├── package.json               # Backend dependencies list
│   └── server.js                  # Main server listener & Socket.io server
├── src/                           # React frontend environment
│   ├── components/                # Reusable UI widgets (AskAJChat, TaskCard, KanbanBoard...)
│   ├── contexts/                  # React contexts (AppContext, AuthContext, AskAJProvider)
│   ├── data/
│   │   └── mockData.ts            # Dummy database context
│   ├── layouts/
│   │   └── AppLayout.tsx          # Wrapper layout injecting AJ and Sidebars globally
│   ├── types/
│   │   └── index.ts               # Core TypeScript definitions (Task, User, Attachment...)
│   ├── App.tsx                    # Routes configurations
│   ├── index.css                  # Tailwinds directives and custom dark mode settings
│   └── main.tsx                   # React entry DOM
├── package.json                   # Frontend configuration & dependencies
├── vite.config.ts                 # Bundler settings
└── README.md                      # Project documentation
```

---

## 🛠️ Requirements & Setup

Ensure you have **Node.js (v20.19+ or v22.12+)** installed.

### 1. Frontend Setup
1.  Navigate to the project root directory.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Launch the local development server:
    ```bash
    npm run dev
    ```
    The application will run at `http://localhost:5173/`.

### 2. Backend Setup (For Live AI responses)
1.  Navigate to the `/server` folder:
    ```bash
    cd server
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Add your Google Gemini API key to your environment variables:
    *   **Windows (Command Prompt)**: `set GEMINI_API_KEY="your_api_key"`
    *   **Windows (PowerShell)**: `$env:GEMINI_API_KEY="your_api_key"`
    *   **Mac/Linux**: `export GEMINI_API_KEY="your_api_key"`
4.  Start the API server:
    ```bash
    npm start
    ```
    The backend runs on port `5000`.

---

## 📦 Production Builds

To compile the frontend client into a single self-contained HTML page (optimized with inline scripts/styles for offline portability):

```bash
npm run build
```

This outputs a compiled single page bundle to `dist/index.html` which is ready to deploy to any free hosting provider like Vercel or Netlify.
