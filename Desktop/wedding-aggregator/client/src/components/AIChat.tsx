import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

interface Message { role: "user" | "assistant"; content: string; }
const SESSION_ID = `session_${Date.now()}`;

const GOLD_GRADIENT = "linear-gradient(135deg, #C9A96E 0%, #A47764 100%)";

export function AIChat({ context }: { context?: string }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Привет! Я Вера ✦ Готова помочь вам создать свадьбу мечты. С чего начнём?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLInputElement>(null);

  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 300); }, [open]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function send() {
    if (!input.trim() || loading) return;
    const text = input.trim();
    setInput("");
    setMessages(p => [...p, { role: "user", content: text }]);
    setLoading(true);
    try {
      const res = await apiRequest("POST", "/api/chat", { message: text, sessionId: SESSION_ID, context });
      const { message } = await res.json();
      setMessages(p => [...p, { role: "assistant", content: message }]);
    } catch {
      setMessages(p => [...p, { role: "assistant", content: "Что-то пошло не так. Попробуйте ещё раз ✦" }]);
    } finally { setLoading(false); }
  }

  function onKey(e: React.KeyboardEvent) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }

  return (
    <>
      {/* ── Floating button ── */}
      <button
        data-testid="button-chat-toggle"
        onClick={() => setOpen(o => !o)}
        aria-label="Открыть чат с ассистентом"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-transform duration-200 hover:scale-110 active:scale-95"
        style={{ background: GOLD_GRADIENT }}
      >
        {open
          ? <X size={20} className="text-white" />
          : <MessageCircle size={20} className="text-white" />}
        {!open && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-background animate-pulse" />
        )}
      </button>

      {/* ── Chat panel ── */}
      <div
        className={cn(
          "fixed bottom-24 right-6 z-50 w-80 rounded-3xl shadow-2xl overflow-hidden flex flex-col border transition-all duration-300",
          open ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-4 scale-95 pointer-events-none"
        )}
        style={{ height: 440, borderColor: "var(--color-border)", background: "var(--color-ivory)" }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 p-4 text-white" style={{ background: GOLD_GRADIENT }}>
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <span className="font-script text-xl leading-none text-white">В</span>
          </div>
          <div>
            <p className="font-body font-semibold text-sm">Вера</p>
            <p className="font-body text-xs text-white/70">Свадебный AI-ассистент</p>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-300 animate-pulse" />
            <span className="font-body text-xs text-white/70">онлайн</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg, i) => (
            <div key={i} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
              {msg.role === "assistant" && (
                <div className="w-7 h-7 rounded-full flex-shrink-0 mr-2 flex items-center justify-center text-white text-xs font-script"
                  style={{ background: GOLD_GRADIENT }}>В</div>
              )}
              <div
                className={cn(
                  "rounded-2xl px-4 py-2.5 font-body text-sm max-w-[200px] leading-relaxed",
                  msg.role === "user"
                    ? "text-white rounded-br-sm"
                    : "rounded-bl-sm"
                )}
                style={
                  msg.role === "user"
                    ? { background: GOLD_GRADIENT }
                    : { background: "var(--color-champagne)", color: "var(--color-text)" }
                }
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="w-7 h-7 rounded-full flex-shrink-0 mr-2 flex items-center justify-center text-white text-xs font-script"
                style={{ background: GOLD_GRADIENT }}>В</div>
              <div className="rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1"
                style={{ background: "var(--color-champagne)" }}>
                {[0, 150, 300].map(d => (
                  <span key={d} className="w-1.5 h-1.5 rounded-full animate-bounce"
                    style={{ background: "var(--color-gold)", animationDelay: `${d}ms` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-3 border-t flex items-center gap-2"
          style={{ borderColor: "var(--color-border)", background: "var(--color-ivory)" }}>
          <Input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKey}
            placeholder="Написать Вере..."
            disabled={loading}
            data-testid="input-chat-message"
            className="rounded-full font-body text-sm border-0 focus-visible:ring-1"
            style={{ background: "var(--color-champagne)", focusRingColor: "var(--color-gold)" }}
          />
          <Button size="icon" onClick={send} disabled={loading || !input.trim()}
            data-testid="button-chat-send"
            className="rounded-full w-9 h-9 flex-shrink-0 text-white"
            style={{ background: input.trim() ? GOLD_GRADIENT : undefined }}>
            <Send size={14} className="text-white" />
          </Button>
        </div>
      </div>
    </>
  );
}
