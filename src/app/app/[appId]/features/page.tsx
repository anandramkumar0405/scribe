"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAppId } from "@/components/providers/AppIdContext";
import { ReleaseView } from "@/components/features/ReleaseView";
import { KanbanView } from "@/components/features/KanbanView";
import { CreateFeatureModal } from "@/components/features/CreateFeatureModal";
import { extractFeaturesFromPRD } from "@/actions/claude";
import { LayoutGrid, List, Sparkles, Loader2, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type ViewMode = "release" | "kanban";

export default function FeaturesPage() {
  const appId = useAppId();
  const features = useQuery(api.features.listByApp, { appId });
  const releases = useQuery(api.releases.listByApp, { appId });
  const prd = useQuery(api.prds.getByApp, { appId });
  const bulkCreate = useMutation(api.features.bulkCreate);

  const [viewMode, setViewMode] = useState<ViewMode>("kanban");
  const [extracting, setExtracting] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  async function handleExtract() {
    if (!prd?.content) return;
    setExtracting(true);
    try {
      const extracted = await extractFeaturesFromPRD(prd.content);
      await bulkCreate({
        appId,
        features: extracted.map((f, i) => ({
          name: f.name,
          description: f.description,
          status: "backlog" as const,
          order: i,
        })),
      });
    } finally {
      setExtracting(false);
    }
  }

  if (features === undefined || releases === undefined) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-medium" style={{ fontFamily: "var(--font-heading)" }}>
            Features
          </h2>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
            {features.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {features.length === 0 && prd?.content && (
            <button
              onClick={handleExtract}
              disabled={extracting}
              className="flex items-center gap-1.5 text-sm border border-indigo-200 text-indigo-600 px-3 py-1.5 rounded-xl hover:bg-indigo-50 disabled:opacity-60 transition-colors"
            >
              {extracting ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              {extracting ? "Extracting..." : "Extract from PRD"}
            </button>
          )}
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 text-sm bg-indigo-600 text-white px-3 py-1.5 rounded-xl hover:bg-indigo-700 transition-colors"
          >
            <Plus size={14} />
            Add Feature
          </button>

          {/* View toggle */}
          <div className="flex items-center bg-gray-100 rounded-xl p-1 gap-1">
            <button
              onClick={() => setViewMode("kanban")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                viewMode === "kanban"
                  ? "bg-white text-gray-900 shadow-soft"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              <LayoutGrid size={14} />
              Progress
            </button>
            <button
              onClick={() => setViewMode("release")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                viewMode === "release"
                  ? "bg-white text-gray-900 shadow-soft"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              <List size={14} />
              Releases
            </button>
          </div>
        </div>
      </div>

      {viewMode === "kanban" && <KanbanView features={features} />}
      {viewMode === "release" && (
        <ReleaseView releases={releases} features={features} appId={appId} />
      )}

      {showCreateModal && (
        <CreateFeatureModal onClose={() => setShowCreateModal(false)} />
      )}
    </div>
  );
}
