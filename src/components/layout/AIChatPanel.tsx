"use client";

import { useState, useRef, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAppId } from "@/components/providers/AppIdContext";
import { streamChatResponse } from "@/actions/claude";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
}

function buildSystemPrompt(
  app: { name: string; type: string } | null | undefined,
  prd: { content: string } | null | undefined,
  stack: {
    builder: string[];
    frontend: string[];
    backend: string[];
    database: string[];
    authentication: string[];
    apis: string[];
  } | null | undefined,
  knowledgeDocs: { title: string; content: string }[] | undefined,
  features: { name: string; description: string; status: string }[] | undefined
): string {
  const parts: string[] = [
    `You are an AI assistant helping with "${app?.name ?? "an app"}" (${app?.type ?? "web"} app).`,
    "You have full context of this app and help the user plan, design, and ship it.",
  ];

  if (prd?.content) {
    parts.push(`\n## Product Requirements Document\n${prd.content}`);
  }

  if (stack) {
    const stackSummary = Object.entries(stack)
      .filter(([, v]) => v.length > 0)
      .map(([k, v]) => `${k}: ${(v as string[]).join(", ")}`)
      .join("\n");
    if (stackSummary) parts.push(`\n## Tech Stack\n${stackSummary}`);
  }

  if (knowledgeDocs && knowledgeDocs.length > 0) {
    const knowledgeSummary = knowledgeDocs
      .map((d) => `### ${d.title}\n${d.content.slice(0, 500)}...`)
      .join("\n\n");
    parts.push(`\n## Knowledge Base\n${knowledgeSummary}`);
  }

  if (features && features.length > 0) {
    const featuresSummary = features
      .map((f) => `- ${f.name} (${f.status}): ${f.description}`)
      .join("\n");
    parts.push(`\n## Features\n${featuresSummary}`);
  }

  return parts.join("\n");
}

export function AIChatPanel() {
  const appId = useAppId();
  const app = useQuery(api.apps.get, { appId });
  const prd = useQuery(api.prds.getByApp, { appId });
  const stack = useQuery(api.stacks.getByApp, { appId });
  const knowledgeDocs = useQuery(api.knowledge.listByApp, { appId });
  const features = useQuery(api.features.listByApp, { appId });

  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hi! I have full context of your app. Ask me anything about planning, features, or next steps." },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || streaming) return;

    const userMessage: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setStreaming(true);

    const context = buildSystemPrompt(app, prd, stack, knowledgeDocs, features);
    const newMessages = [...messages, userMessage];

    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    try {
      const stream = await streamChatResponse(
        newMessages.map((m) => ({ role: m.role, content: m.content })),
        context
      );
      const reader = stream.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content: updated[updated.length - 1].content + chunk,
          };
          return updated;
        });
      }
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
        };
        return updated;
      });
    } finally {
      setStreaming(false);
    }
  }

  return (
    <div className="w-80 shrink-0 flex flex-col border-r border-gray-200 bg-white h-full overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100">
        <h3 className="text-sm font-medium text-gray-900" style={{ fontFamily: "var(--font-heading)" }}>
          AI Assistant
        </h3>
        <p className="text-xs text-gray-400 mt-0.5">Context-aware for your app</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={cn(
              "flex",
              msg.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            <div
              className={cn(
                "max-w-[85%] px-3 py-2 rounded-xl text-sm",
                msg.role === "user"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 text-gray-800"
              )}
            >
              {msg.content || (streaming && i === messages.length - 1 ? (
                <span className="inline-block w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
              ) : "")}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="p-3 border-t border-gray-100">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            placeholder="Ask anything..."
            disabled={streaming}
            className="flex-1 text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white disabled:opacity-60"
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || streaming}
            className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-40 transition-colors"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
