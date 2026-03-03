"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { ReleaseColumn } from "./ReleaseColumn";
import { Plus } from "lucide-react";

interface ReleaseViewProps {
  releases: { _id: Id<"releases">; name: string; order: number }[];
  features: {
    _id: Id<"features">;
    name: string;
    description: string;
    status: string;
    order: number;
    releaseId?: Id<"releases">;
  }[];
  appId: Id<"apps">;
}

export function ReleaseView({ releases, features, appId }: ReleaseViewProps) {
  const createRelease = useMutation(api.releases.create);
  const [newReleaseName, setNewReleaseName] = useState("");
  const [adding, setAdding] = useState(false);

  const sorted = [...releases].sort((a, b) => a.order - b.order);
  const unassigned = features.filter((f) => !f.releaseId);

  async function handleAddRelease() {
    if (!newReleaseName.trim()) return;
    await createRelease({ appId, name: newReleaseName.trim(), order: releases.length });
    setNewReleaseName("");
    setAdding(false);
  }

  return (
    <div className="space-y-4">
      {sorted.map((release) => (
        <ReleaseColumn
          key={release._id}
          release={release}
          features={features.filter((f) => f.releaseId === release._id)}
        />
      ))}

      {unassigned.length > 0 && (
        <ReleaseColumn
          release={{ _id: "unassigned" as Id<"releases">, name: "Unassigned" }}
          features={unassigned}
        />
      )}

      {adding ? (
        <div className="flex gap-2">
          <input
            autoFocus
            type="text"
            value={newReleaseName}
            onChange={(e) => setNewReleaseName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddRelease();
              if (e.key === "Escape") { setAdding(false); setNewReleaseName(""); }
            }}
            placeholder="Release name (e.g. v1.0)"
            className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            onClick={handleAddRelease}
            className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            Add
          </button>
        </div>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 px-3 py-2 rounded-xl transition-colors w-full"
        >
          <Plus size={14} />
          Add Release
        </button>
      )}
    </div>
  );
}
