import React from "react";
import { Sparkles, MessageSquare } from "lucide-react";
import { useAskAJ } from "../contexts/AskAJProvider";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";

export const AskAJFloatingButton: React.FC = () => {
  const { isOpen, setIsOpen } = useAskAJ();

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.06, y: -2 }}
        whileTap={{ scale: 0.94 }}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className={cn(
          "flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 via-brand-600 to-violet-600 text-white shadow-xl shadow-brand-500/30 transition-all focus:outline-none focus:ring-4 focus:ring-brand-100 dark:focus:ring-brand-500/10 cursor-pointer",
          isOpen && "rotate-90"
        )}
        title="Ask AJ AI Assistant"
        aria-label="Toggle AI assistant"
      >
        {isOpen ? (
          <Sparkles className="h-6 w-6 animate-pulse" />
        ) : (
          <div className="relative">
            <Sparkles className="h-6 w-6" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>
        )}
      </motion.button>
    </div>
  );
};

export default AskAJFloatingButton;
