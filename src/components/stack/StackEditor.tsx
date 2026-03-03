"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAppId } from "@/components/providers/AppIdContext";
import { StackCategoryInput } from "@/components/onboarding/StackCategoryInput";
import { Save, X } from "lucide-react";

const STACK_OPTIONS = {
  builder: ["Lovable", "Bolt", "Replit", "Cursor", "Claude Code"],
  frontend: ["React", "Next.js", "Vite", "TypeScript", "Tailwind"],
  backend: ["Convex", "Supabase", "Firebase"],
  database: ["Convex", "Supabase", "Firebase"],
  authentication: ["Supabase", "Convex", "Clerk", "Better Auth", "WorkOS"],
  apis: ["OpenAI", "Claude", "Google Gemini"],
};

interface StackEditorProps {
  initialStack: {
    builder: string[];
    frontend: string[];
    backend: string[];
    database: string[];
    authentication: string[];
    apis: string[];
  };
  onClose: () => void;
}

export function StackEditor({ initialStack, onClose }: StackEditorProps) {
  const appId = useAppId();
  const updateStack = useMutation(api.stacks.update);
  const [stack, setStack] = useState(initialStack);
  const [saving, setSaving] = useState(false);

  function updateCategory(key: keyof typeof stack) {
    return (value: string[]) => setStack((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    setSaving(true);
    try {
      await updateStack({ appId, ...stack });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {(Object.keys(STACK_OPTIONS) as (keyof typeof STACK_OPTIONS)[]).map((key) => (
          <StackCategoryInput
            key={key}
            label={key.charAt(0).toUpperCase() + key.slice(1)}
            options={STACK_OPTIONS[key]}
            value={stack[key]}
            onChange={updateCategory(key)}
          />
        ))}
      </div>
      <div className="flex gap-2">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-60 transition-colors"
        >
          <Save size={14} />
          {saving ? "Saving..." : "Save Stack"}
        </button>
        <button
          onClick={onClose}
          className="flex items-center gap-2 border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          <X size={14} />
          Cancel
        </button>
      </div>
    </div>
  );
}
