"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useAppId } from "@/components/providers/AppIdContext";
import { generateFeatureIdeas } from "@/actions/claude";
import { X, Plus, Sparkles, Loader2, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface CreateFeatureModalProps {
  releaseId?: Id<"releases">;
  defaultStatus?: string;
  onClose: () => void;
}

export function CreateFeatureModal({
  releaseId,
  defaultStatus = "backlog",
  onClose,
}: CreateFeatureModalProps) {
  const appId = useAppId();
  const createFeature = useMutation(api.features.create);
  const features = useQuery(api.features.listByApp, { appId });
  const prd = useQuery(api.prds.getByApp, { appId });

  const [tab, setTab] = useState<"scratch" | "ideas">("scratch");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const [ideas, setIdeas] = useState<{ name: string; description: string }[]>([]);
  const [loadingIdeas, setLoadingIdeas] = useState(false);
  const [selectedIdeas, setSelectedIdeas] = useState<Set<number>>(new Set());

  async function handleCreate() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await createFeature({
        appId,
        releaseId,
        name: name.trim(),
        description: description.trim(),
        status: defaultStatus as "backlog" | "todo" | "in_progress" | "testing" | "done",
        order: Date.now(),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  async function loadIdeas() {
    setLoadingIdeas(true);
    setIdeas([]);
    try {
      const existing = (features as Array<{ name: string; description: string }> | undefined)?.map((f) => ({ name: f.name, description: f.description })) ?? [];
      const generated = await generateFeatureIdeas(prd?.content ?? "", existing);
      setIdeas(generated);
    } finally {
      setLoadingIdeas(false);
    }
  }

  async function addSelectedIdeas() {
    setSaving(true);
    try {
      for (const idx of selectedIdeas) {
        const idea = ideas[idx];
        if (idea) {
          await createFeature({
            appId,
            releaseId,
            name: idea.name,
            description: idea.description,
            status: defaultStatus as "backlog" | "todo" | "in_progress" | "testing" | "done",
            order: Date.now() + idx,
          });
        }
      }
      onClose();
    } finally {
      setSaving(false);
    }
  }

  function toggleIdea(idx: number) {
    setSelectedIdeas((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-card w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium" style={{ fontFamily: "var(--font-heading)" }}>
            Add Feature
          </h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded-lg">
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-4">
          <button
            onClick={() => setTab("scratch")}
            className={cn(
              "flex-1 text-sm font-medium py-1.5 rounded-lg transition-colors",
              tab === "scratch" ? "bg-white text-gray-900 shadow-soft" : "text-gray-500 hover:text-gray-700"
            )}
          >
            From scratch
          </button>
          <button
            onClick={() => { setTab("ideas"); if (ideas.length === 0) loadIdeas(); }}
            className={cn(
              "flex-1 flex items-center justify-center gap-1 text-sm font-medium py-1.5 rounded-lg transition-colors",
              tab === "ideas" ? "bg-white text-gray-900 shadow-soft" : "text-gray-500 hover:text-gray-700"
            )}
          >
            <Sparkles size={13} />
            Feature Ideas
          </button>
        </div>

        {/* From scratch */}
        {tab === "scratch" && (
          <div className="space-y-3">
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="Feature name"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)"
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            />
            <button
              onClick={handleCreate}
              disabled={!name.trim() || saving}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-60 transition-colors"
            >
              <Plus size={14} />
              {saving ? "Adding..." : "Add Feature"}
            </button>
          </div>
        )}

        {/* Feature ideas */}
        {tab === "ideas" && (
          <div>
            {loadingIdeas ? (
              <div className="flex flex-col items-center py-10 gap-3 text-gray-400">
                <Loader2 size={24} className="animate-spin" />
                <p className="text-sm">Generating ideas...</p>
              </div>
            ) : (
              <div className="space-y-2">
                {ideas.map((idea, idx) => (
                  <button
                    key={idx}
                    onClick={() => toggleIdea(idx)}
                    className={cn(
                      "w-full text-left p-3 rounded-xl border transition-all",
                      selectedIdeas.has(idx)
                        ? "border-indigo-300 bg-indigo-50"
                        : "border-gray-100 bg-gray-50 hover:border-indigo-200"
                    )}
                  >
                    <div className="flex items-start gap-2">
                      <div className={cn(
                        "mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0",
                        selectedIdeas.has(idx) ? "bg-indigo-600 border-indigo-600" : "border-gray-300"
                      )}>
                        {selectedIdeas.has(idx) && <Check size={10} className="text-white" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{idea.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{idea.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={loadIdeas}
                    className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 px-3 py-2 rounded-xl transition-colors"
                  >
                    <Sparkles size={13} />
                    Regenerate
                  </button>
                  <button
                    onClick={addSelectedIdeas}
                    disabled={selectedIdeas.size === 0 || saving}
                    className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-60 transition-colors"
                  >
                    {saving ? "Adding..." : `Add ${selectedIdeas.size > 0 ? selectedIdeas.size : ""} Feature${selectedIdeas.size !== 1 ? "s" : ""}`}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
