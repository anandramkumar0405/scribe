"use client";

import { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { FeatureCard } from "./FeatureCard";
import { CreateFeatureModal } from "./CreateFeatureModal";
import { Plus, ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ReleaseColumnProps {
  release: {
    _id: Id<"releases">;
    name: string;
  };
  features: {
    _id: Id<"features">;
    name: string;
    description: string;
    status: string;
    order: number;
    releaseId?: Id<"releases">;
  }[];
}

function DroppableArea({
  releaseId,
  features,
}: {
  releaseId: Id<"releases">;
  features: ReleaseColumnProps["features"];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: releaseId });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "space-y-2 min-h-[60px] p-2 rounded-xl transition-colors",
        isOver ? "bg-indigo-50" : ""
      )}
    >
      <SortableContext
        items={features.map((f) => f._id)}
        strategy={verticalListSortingStrategy}
      >
        {features.map((feature) => (
          <FeatureCard key={feature._id} feature={feature} />
        ))}
      </SortableContext>
    </div>
  );
}

export function ReleaseColumn({ release, features }: ReleaseColumnProps) {
  const [showModal, setShowModal] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const reorder = useMutation(api.features.reorder);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const featureId = active.id as Id<"features">;
    const feature = features.find((f) => f._id === featureId);
    if (!feature) return;

    await reorder({
      featureId,
      releaseId: over.id as Id<"releases">,
      status: feature.status as "backlog" | "todo" | "in_progress" | "testing" | "done",
      order: Date.now(),
    });
  }

  const sorted = [...features].sort((a, b) => a.order - b.order);

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-soft">
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="flex items-center gap-2 text-sm font-medium text-gray-800 hover:text-gray-900"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
          {release.name}
          <span className="text-xs text-gray-400 font-normal">({features.length})</span>
        </button>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1 text-xs text-indigo-600 hover:bg-indigo-50 px-2 py-1 rounded-lg transition-colors"
        >
          <Plus size={12} />
          Add
        </button>
      </div>

      {!collapsed && (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <DroppableArea releaseId={release._id} features={sorted} />
        </DndContext>
      )}

      {showModal && (
        <CreateFeatureModal
          releaseId={release._id}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
