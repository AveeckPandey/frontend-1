"use client";

import { useState, useRef, useEffect } from "react";
import { useStore } from "@/store/useStore";
import { Send, User, Activity } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hello! I'm your Health AI assistant. How can I help you today?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { analysisResult } = useStore();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: userMessage,
          context: analysisResult // Pass the extracted health context if available
        }),
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, I encountered an error. Please try again." }]);
      }
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Failed to connect to the chat service." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center p-4 sm:p-8 flex-1 w-full min-h-[calc(100vh-130px)] overflow-hidden">
      {/* Orb glows */}
      <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-[rgba(160,80,255,0.25)] rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/3 left-1/4 w-[500px] h-[500px] bg-[rgba(200,160,255,0.15)] rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-3xl w-full flex flex-col bg-surface rounded-2xl shadow-2xl border border-border-default backdrop-blur-md h-[75vh]">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-border-default flex items-center gap-3 bg-surface-focus rounded-t-2xl">
          <div className="bg-[rgba(192,132,252,0.2)] p-2 rounded-full border border-[rgba(192,132,252,0.3)]">
            <Activity className="w-5 h-5 text-brand" />
          </div>
          <div>
            <h2 className="font-semibold text-text-primary">Health AI Assistant</h2>
            {analysisResult && (
              <p className="text-xs text-brand-mid font-medium">Context active from recent upload</p>
            )}
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "ml-auto flex-row-reverse" : ""}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === "user" ? "bg-surface border border-border-default" : "bg-[rgba(192,132,252,0.2)] border border-[rgba(192,132,252,0.3)]"}`}>
                {msg.role === "user" ? <User className="w-4 h-4 text-text-secondary" /> : <Activity className="w-4 h-4 text-brand" />}
              </div>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.role === "user" ? "bg-gradient-to-br from-brand-dark to-brand text-white rounded-tr-sm shadow-[0_0_15px_rgba(160,80,255,0.2)]" : "bg-surface-focus text-text-primary rounded-tl-sm border border-border-default"}`}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3 max-w-[85%]">
              <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[rgba(192,132,252,0.2)] border border-[rgba(192,132,252,0.3)] flex-shrink-0">
                <Activity className="w-4 h-4 text-brand" />
              </div>
              <div className="p-4 rounded-2xl bg-surface-focus rounded-tl-sm border border-border-default flex items-center gap-1.5 h-[52px]">
                <div className="w-2 h-2 rounded-full bg-brand animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-brand animate-bounce delay-75" />
                <div className="w-2 h-2 rounded-full bg-brand animate-bounce delay-150" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <div className="p-4 border-t border-border-default bg-surface rounded-b-2xl">
          <div className="flex items-end gap-2 bg-surface-focus rounded-xl border border-border-default p-2 focus-within:ring-2 focus-within:ring-brand/30 focus-within:border-brand transition-all shadow-inner">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me about your health..."
              className="flex-1 max-h-32 min-h-[44px] bg-transparent border-none focus:ring-0 resize-none p-2 text-sm text-text-primary placeholder-text-muted"
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || loading}
              className="p-3 rounded-lg bg-gradient-to-r from-brand-dark to-brand hover:brightness-110 text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed mb-1 mr-1 shadow-[0_0_10px_rgba(160,80,255,0.3)]"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
        
      </div>
    </div>
  );
}
