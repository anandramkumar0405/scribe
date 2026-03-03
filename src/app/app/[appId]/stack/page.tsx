"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAppId } from "@/components/providers/AppIdContext";
import { StackDisplay } from "@/components/stack/StackDisplay";
import { StackEditor } from "@/components/stack/StackEditor";
import { extractStackFromPRD } from "@/actions/claude";
import { Layers, Edit2, Sparkles } from "lucide-react";

const EMPTY_STACK = {
  builder: [],
  frontend: [],
  backend: [],
  database: [],
  authentication: [],
  apis: [],
};

export default function StackPage() {
  const appId = useAppId();
  const stack = useQuery(api.stacks.getByApp, { appId });
  const prd = useQuery(api.prds.getByApp, { appId });
  const updateStack = useMutation(api.stacks.update);

  const [editing, setEditing] = useState(false);
  const [extracting, setExtracting] = useState(false);

  async function handleExtract() {
    if (!prd?.content) return;
    setExtracting(true);
    try {
      const extracted = await extractStackFromPRD(prd.content);
      await updateStack({ appId, ...extracted });
    } finally {
      setExtracting(false);
    }
  }

  if (stack === undefined) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const currentStack = stack ?? EMPTY_STACK;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Layers size={18} className="text-indigo-600" />
          <h2 className="text-lg font-medium" style={{ fontFamily: "var(--font-heading)" }}>
            Tech Stack
          </h2>
        </div>
        <div className="flex gap-2">
          {prd?.content && (
            <button
              onClick={handleExtract}
              disabled={extracting}
              className="flex items-center gap-1.5 text-sm border border-indigo-200 text-indigo-600 px-3 py-1.5 rounded-xl hover:bg-indigo-50 disabled:opacity-60 transition-colors"
            >
              <Sparkles size={14} />
              {extracting ? "Extracting..." : "Extract from PRD"}
            </button>
          )}
          <button
            onClick={() => setEditing(!editing)}
            className="flex items-center gap-1.5 text-sm border border-gray-200 text-gray-600 px-3 py-1.5 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <Edit2 size={14} />
            {editing ? "View Mode" : "Edit Stack"}
          </button>
        </div>
      </div>

      {editing ? (
        <StackEditor
          initialStack={currentStack}
          onClose={() => setEditing(false)}
        />
      ) : (
        <StackDisplay stack={currentStack} />
      )}
    </div>
  );
}
