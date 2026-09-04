// src/components/RAGChatCard.jsx
import { useEffect, useRef, useState, useCallback } from "react";
import { Send, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/* ─── Stable ID counter ──────────────────────────────────────────────── */
let _id = 0;
const uid = () => `m-${++_id}`;

/* ─── Helpers ────────────────────────────────────────────────────────── */
function timestamp() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function makeMsg(role, text, type = "normal") {
  return { id: uid(), role, text, time: timestamp(), type };
}

const WELCOME = makeMsg(
  "assistant",
  "Hi — I'm your Recycling Assistant. Ask me how to sort, prepare, or dispose of any item.",
);

/* ─── Animated typing dots ───────────────────────────────────────────── */
function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-1 py-0.5">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-emerald-400"
          animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
          transition={{
            duration: 0.9,
            repeat: Infinity,
            delay: i * 0.18,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

/* ─── Message bubble ─────────────────────────────────────────────────── */
function Bubble({ msg }) {
  const isUser   = msg.role === "user";
  const isSystem = msg.type === "system";

  /* System messages (item context change) */
  if (isSystem) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex justify-center py-1"
      >
        <div className="flex items-center gap-2 rounded-full border border-emerald-400/20
                        bg-emerald-500/[0.06] px-3 py-1">
          <span className="h-1 w-1 rounded-full bg-emerald-400/60" />
          <span className="text-[10px] font-mono text-emerald-300/70 tracking-[0.14em]">
            {msg.text}
          </span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={`flex gap-2 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      {!isUser && (
        <div className="flex-none mt-0.5 w-6 h-6 rounded-full flex items-center justify-center
                        bg-emerald-500/15 border border-emerald-400/30
                        shadow-[0_0_8px_rgba(16,185,129,0.25)]">
          <span className="text-[11px]">:recycle:</span>
        </div>
      )}

      <div className={`flex flex-col gap-1 max-w-[82%] ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed border ${
            isUser
              ? `rounded-tr-sm
                 bg-emerald-500/15 border-emerald-400/35 text-emerald-50
                 shadow-[0_0_16px_rgba(16,185,129,0.18)]`
              : `rounded-tl-sm
                 bg-slate-800/60 border-white/[0.08] text-slate-100
                 shadow-[0_2px_12px_rgba(0,0,0,0.3)]`
          }`}
        >
          {msg.text}
        </div>
        <span className="text-[9px] text-slate-600 px-1 font-mono">{msg.time}</span>
      </div>
    </motion.div>
  );
}

/* ─── Error banner ───────────────────────────────────────────────────── */
function ErrorBanner({ onDismiss }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      className="mx-3 mb-2 flex items-center gap-2 rounded-xl border border-red-400/30
                 bg-red-500/10 px-3 py-2"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-red-400 flex-none" />
      <p className="flex-1 text-[11px] text-red-300">Server didn't respond. Try again.</p>
      <button onClick={onDismiss} className="text-red-400 hover:text-red-200 transition-colors">
        <RotateCcw size={12} />
      </button>
    </motion.div>
  );
}

/* ─── Main component ─────────────────────────────────────────────────── */
export default function RAGChatCard({ socket, item, language = "en", location }) {
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(false);

  const bottomRef  = useRef(null);
  const textareaRef = useRef(null);
  const prevItem   = useRef(item);

  /* ── Auto-scroll ─────────────────────────────────────────────────── */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  /* ── Textarea auto-resize ────────────────────────────────────────── */
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [input]);

  /* ── Item context change notification ───────────────────────────── */
  useEffect(() => {
    if (!item || item === prevItem.current) return;
    prevItem.current = item;
    setMessages((prev) => [
      ...prev,
      makeMsg("system", `Context updated · now analysing: ${item}`, "system"),
    ]);
  }, [item]);

  /* ── Socket: chat response ───────────────────────────────────────── */
  useEffect(() => {
    const handleResponse = (data) => {
      setLoading(false);
      setError(false);
      setMessages((prev) => [
        ...prev,
        makeMsg("assistant", data?.answer || "No response available."),
      ]);
    };

    const handleError = () => {
      setLoading(false);
      setError(true);
    };

    socket.on("chat_response", handleResponse);
    socket.on("chat_error",    handleError);
    socket.on("connect_error", handleError);

    return () => {
      socket.off("chat_response", handleResponse);
      socket.off("chat_error",    handleError);
      socket.off("connect_error", handleError);
    };
  }, [socket]);

  /* ── Send ────────────────────────────────────────────────────────── */
  const sendMessage = useCallback(() => {
    const question = input.trim();
    if (!question || loading) return;

    setMessages((prev) => [...prev, makeMsg("user", question)]);
    setInput("");
    setError(false);
    setLoading(true);

    socket.emit("chat_message", {
      item:     item ?? null,
      question,
      language,
      location,
    });
  }, [input, loading, socket, item, language, location]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const canSend = !!input.trim() && !loading;

  return (
    /*  h-full so the parent flex container controls height — no hardcoded h-[400px].
        Transparent bg/no border — parent panel already provides the shell.           */
    <div className="flex flex-col h-full w-full">

      {/* ── Error banner ───────────────────────────────────────────── */}
      <AnimatePresence>
        {error && <ErrorBanner onDismiss={() => setError(false)} />}
      </AnimatePresence>

      {/* ── Message list ───────────────────────────────────────────── */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-3
                      scrollbar-thin scrollbar-track-transparent scrollbar-thumb-slate-700">
        {messages.map((msg) => (
          <Bubble key={msg.id} msg={msg} />
        ))}

        {/* Typing indicator */}
        <AnimatePresence>
          {loading && (
            <motion.div
              key="typing"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="flex gap-2 items-end"
            >
              <div className="w-6 h-6 rounded-full flex items-center justify-center flex-none
                              bg-emerald-500/15 border border-emerald-400/30">
                <span className="text-[11px]">:recycle:</span>
              </div>
              <div className="rounded-2xl rounded-tl-sm border border-white/[0.08]
                              bg-slate-800/60 px-3 py-2.5">
                <TypingDots />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={bottomRef} />
      </div>

      {/* ── Input row ──────────────────────────────────────────────── */}
      <div className="flex-none border-t border-white/[0.07] bg-slate-950/70 px-3 py-2.5">
        <div className="flex items-end gap-2">
          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={item ? `Ask about ${item}…` : "Ask about waste sorting…"}
            rows={1}
            className="flex-1 resize-none overflow-hidden rounded-xl border border-white/[0.09]
                       bg-black/35 px-3.5 py-2.5 text-[13px] leading-relaxed
                       text-slate-100 placeholder:text-slate-600 outline-none
                       focus:border-emerald-400/50 focus:ring-1 focus:ring-emerald-400/25
                       transition-colors"
            style={{ minHeight: 40, maxHeight: 120 }}
          />

          {/* Send button */}
          <motion.button
            onClick={sendMessage}
            disabled={!canSend}
            whileHover={canSend ? { scale: 1.06 } : {}}
            whileTap={canSend  ? { scale: 0.94 } : {}}
            className={`flex-none flex items-center justify-center w-9 h-9 rounded-xl border
                        transition-colors duration-150 ${
              canSend
                ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-400/28 hover:border-emerald-300/80 shadow-[0_0_12px_rgba(16,185,129,0.25)]"
                : "border-slate-800 bg-slate-900/60 text-slate-600 cursor-not-allowed"
            }`}
          >
            <Send size={15} />
          </motion.button>
        </div>

        {/* Subtle hint */}
        <p className="mt-1.5 text-[9px] font-mono text-slate-600 text-right tracking-wide">
          Enter to send · Shift+Enter for newline
        </p>
      </div>
    </div>
  );
}