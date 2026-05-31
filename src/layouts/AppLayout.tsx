import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import ProjectCreateModal from "../components/ProjectCreateModal";
import TaskCreateModal from "../components/TaskCreateModal";
import { useApp } from "../contexts/AppContext";
import { AskAJProvider } from "../contexts/AskAJProvider";
import AskAJFloatingButton from "../components/AskAJFloatingButton";
import AskAJChat from "../components/AskAJChat";

interface Props {
  children: React.ReactNode;
  hideSearch?: boolean;
  searchPlaceholder?: string;
}

export const AppLayout: React.FC<Props> = ({ children, hideSearch, searchPlaceholder }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [projectOpen, setProjectOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const { projects } = useApp();

  return (
    <AskAJProvider>
      <div className="flex min-h-screen bg-[#f6f7fb] text-slate-900 dark:bg-[#0b0d14] dark:text-slate-100">
        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onCreateProject={() => setProjectOpen(true)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar
            onMenu={() => setSidebarOpen(true)}
            onCreateProject={() => setProjectOpen(true)}
            onCreateTask={() => setTaskOpen(true)}
            hideSearch={hideSearch}
            searchPlaceholder={searchPlaceholder}
          />
          <main className="min-w-0 flex-1 overflow-x-hidden">{children}</main>
        </div>

        <ProjectCreateModal open={projectOpen} onClose={() => setProjectOpen(false)} />
        <TaskCreateModal
          open={taskOpen}
          onClose={() => setTaskOpen(false)}
          projectId={projects[0]?.id ?? null}
        />

        {/* Ask AJ Chat Assistant */}
        <AskAJFloatingButton />
        <AskAJChat />
      </div>
    </AskAJProvider>
  );
};

export default AppLayout;
