import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Send, RotateCcw, Trash2 } from "lucide-react";
import { useAskAJ } from "../contexts/AskAJProvider";
import { cn } from "../utils/cn";

const SUGGESTED_PROMPTS = [
  "Show my tasks",
  "Project summary",
  "Create task 'API Design'",
  "Upcoming deadlines",
  "Team workload",
  "Productivity tips",
];

export const AskAJChat: React.FC = () => {
  const { isOpen, setIsOpen, messages, isThinking, sendMessage, clearHistory } = useAskAJ();
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the bottom when messages or thinking state changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isThinking) return;
    sendMessage(input.trim());
    setInput("");
  };

  const handlePromptClick = (prompt: string) => {
    if (isThinking) return;
    sendMessage(prompt);
  };

  // Helper to parse simple markdown bold & lists
  const renderMessageText = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      let processed = line;
      // Convert **bold** to HTML
      processed = processed.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
      // Convert `code` to HTML
      processed = processed.replace(/`(.*?)`/g, "<code class='bg-slate-200 dark:bg-slate-700 px-1 py-0.5 rounded text-xs'>$1</code>");

      if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
        const content = processed.replace(/^[-*]\s+/, "");
        return (
          <li
            key={idx}
            className="ml-4 list-disc mt-1 text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        );
      }

      return (
        <p
          key={idx}
          className="mt-1 text-sm min-h-[1.1rem] leading-relaxed"
          dangerouslySetInnerHTML={{ __html: processed }}
        />
      );
    });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.95 }}
        transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
        className={cn(
          "fixed bottom-24 right-6 z-50 flex h-[580px] w-96 max-w-[calc(100vw-2rem)] max-h-[calc(100vh-8rem)] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900",
          "md:w-[410px] md:h-[620px]"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-br from-slate-50 to-white px-5 py-4 dark:border-slate-800 dark:from-slate-900 dark:to-slate-950">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-md shadow-brand-500/20">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">Ask AJ</span>
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Workspace Assistant</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={clearHistory}
              title="Clear chat history"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-850 dark:hover:text-slate-200 transition"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-850 dark:hover:text-slate-200 transition"
              aria-label="Close assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50 dark:bg-slate-950/20">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex flex-col max-w-[85%] rounded-2xl p-3.5 shadow-sm text-sm border transition",
                msg.sender === "user"
                  ? "self-end ml-auto bg-brand-500 text-white border-transparent rounded-tr-none"
                  : "self-start bg-white text-slate-800 border-slate-100 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-850 rounded-tl-none"
              )}
            >
              {msg.sender === "user" ? (
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              ) : (
                <div className="space-y-1">{renderMessageText(msg.text)}</div>
              )}
              <span
                className={cn(
                  "mt-1 text-[9px] self-end opacity-75",
                  msg.sender === "user" ? "text-brand-100" : "text-slate-400"
                )}
              >
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          ))}

          {/* Typing Indicator */}
          {isThinking && (
            <div className="self-start flex items-center gap-1.5 bg-white border border-slate-100 rounded-2xl rounded-tl-none p-3.5 shadow-sm dark:bg-slate-900 dark:border-slate-850 w-20">
              <span className="h-2 w-2 rounded-full bg-brand-500 animate-bounce [animation-delay:-0.3s]" />
              <span className="h-2 w-2 rounded-full bg-brand-500 animate-bounce [animation-delay:-0.15s]" />
              <span className="h-2 w-2 rounded-full bg-brand-500 animate-bounce" />
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && !isThinking && (
          <div className="px-5 pt-3 bg-slate-50/50 dark:bg-slate-950/20">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Suggested Actions</div>
            <div className="flex flex-wrap gap-1.5 pb-2">
              {SUGGESTED_PROMPTS.map((p) => (
                <button
                  key={p}
                  onClick={() => handlePromptClick(p)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-350 dark:hover:bg-slate-850"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Form Input */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-100 bg-white p-4 flex gap-2 items-center dark:border-slate-800 dark:bg-slate-900"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isThinking}
            placeholder="Ask AJ anything..."
            className="h-11 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-850 placeholder:text-slate-400 outline-none focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-650 dark:focus:bg-slate-950 dark:focus:ring-brand-500/10 transition"
          />
          <button
            type="submit"
            disabled={!input.trim() || isThinking}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-md shadow-brand-500/20 hover:opacity-95 disabled:opacity-50 transition cursor-pointer"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </motion.div>
    </AnimatePresence>
  );
};

export default AskAJChat;
