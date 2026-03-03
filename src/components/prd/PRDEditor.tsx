"use client";

import { useState, useRef, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAppId } from "@/components/providers/AppIdContext";
import { MarkdownEditor } from "@/components/ui/MarkdownEditor";
import { SaveStatus } from "./SaveStatus";
import { Download, FileText } from "lucide-react";

export function PRDEditor() {
  const appId = useAppId();
  const prd = useQuery(api.prds.getByApp, { appId });
  const upsertPrd = useMutation(api.prds.upsert);

  const [content, setContent] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Sync from server on first load
  if (prd !== undefined && content === null) {
    setContent(prd?.content ?? "");
  }

  const handleChange = useCallback(
    (value: string) => {
      setContent(value);
      setSaveStatus("saving");

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(async () => {
        try {
          await upsertPrd({ appId, content: value });
          setLastSavedAt(new Date());
          setSaveStatus("saved");
        } catch {
          setSaveStatus("idle");
        }
      }, 1500);
    },
    [appId, upsertPrd]
  );

  function handleDownload() {
    const blob = new Blob([content ?? ""], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "prd.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (prd === undefined) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const displayContent = content ?? "";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText size={18} className="text-indigo-600" />
          <h2 className="text-lg font-medium" style={{ fontFamily: "var(--font-heading)" }}>
            Product Requirements Document
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <SaveStatus status={saveStatus} lastSavedAt={lastSavedAt} />
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 px-3 py-1.5 rounded-lg transition-colors"
          >
            <Download size={14} />
            Download
          </button>
        </div>
      </div>

      {displayContent === "" && saveStatus === "idle" && (
        <div className="text-sm text-gray-400 bg-indigo-50 border border-indigo-100 rounded-xl p-4">
          Start writing your PRD below. Describe your app&apos;s goals, features, and requirements.
          The AI assistant can help you draft and refine it.
        </div>
      )}

      <MarkdownEditor value={displayContent} onChange={handleChange} height={600} />
    </div>
  );
}
