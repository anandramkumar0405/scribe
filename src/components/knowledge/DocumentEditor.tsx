"use client";

import { useState, useRef, useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { MarkdownEditor } from "@/components/ui/MarkdownEditor";
import { SaveStatus } from "@/components/prd/SaveStatus";
import { ArrowLeft, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAppId } from "@/components/providers/AppIdContext";

interface DocumentEditorProps {
  docId?: Id<"knowledge">;
  initialTitle?: string;
  initialContent?: string;
}

export function DocumentEditor({
  docId,
  initialTitle = "",
  initialContent = "",
}: DocumentEditorProps) {
  const appId = useAppId();
  const router = useRouter();
  const updateDoc = useMutation(api.knowledge.update);
  const createDoc = useMutation(api.knowledge.create);

  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const currentDocId = useRef<Id<"knowledge"> | null>(docId ?? null);

  const handleChange = useCallback(
    (newContent: string) => {
      setContent(newContent);
      setSaveStatus("saving");

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(async () => {
        try {
          if (currentDocId.current) {
            await updateDoc({ docId: currentDocId.current, title, content: newContent });
          } else {
            const newId = await createDoc({ appId, title: title || "Untitled", content: newContent });
            currentDocId.current = newId;
          }
          setLastSavedAt(new Date());
          setSaveStatus("saved");
        } catch {
          setSaveStatus("idle");
        }
      }, 1500);
    },
    [appId, title, updateDoc, createDoc]
  );

  async function handleTitleChange(newTitle: string) {
    setTitle(newTitle);
    if (currentDocId.current) {
      setSaveStatus("saving");
      try {
        await updateDoc({ docId: currentDocId.current, title: newTitle, content });
        setLastSavedAt(new Date());
        setSaveStatus("saved");
      } catch {
        setSaveStatus("idle");
      }
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.push(`/app/${appId}/knowledge`)}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ArrowLeft size={14} />
          Knowledge Base
        </button>
        <SaveStatus status={saveStatus} lastSavedAt={lastSavedAt} />
      </div>

      <input
        type="text"
        value={title}
        onChange={(e) => handleTitleChange(e.target.value)}
        placeholder="Document title..."
        className="text-2xl font-medium border-0 border-b border-gray-100 pb-3 focus:outline-none focus:border-indigo-300 bg-transparent"
        style={{ fontFamily: "var(--font-heading)" }}
      />

      <MarkdownEditor value={content} onChange={handleChange} height={560} />
    </div>
  );
}
