"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Id } from "@/convex/_generated/dataModel";
import { FeatureCard } from "./FeatureCard";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { CreateFeatureModal } from "./CreateFeatureModal";

type Status = "backlog" | "todo" | "in_progress" | "testing" | "done";

const STATUS_LABELS: Record<Status, string> = {
  backlog: "Backlog",
  todo: "To Do",
  in_progress: "In Progress",
  testing: "Testing",
  done: "Done",
};

const STATUS_COLORS: Record<Status, string> = {
  backlog: "text-gray-500 bg-gray-100",
  todo: "text-blue-600 bg-blue-50",
  in_progress: "text-amber-600 bg-amber-50",
  testing: "text-purple-600 bg-purple-50",
  done: "text-green-600 bg-green-50",
};

interface KanbanColumnProps {
  status: Status;
  features: {
    _id: Id<"features">;
    name: string;
    description: string;
    status: string;
  }[];
}

export function KanbanColumn({ status, features }: KanbanColumnProps) {
  const [showModal, setShowModal] = useState(false);
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div className="flex flex-col min-w-[200px] w-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", STATUS_COLORS[status])}>
            {STATUS_LABELS[status]}
          </span>
          <span className="text-xs text-gray-400">{features.length}</span>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="p-1 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
        >
          <Plus size={14} />
        </button>
      </div>

      <div
        ref={setNodeRef}
        className={cn(
          "flex-1 space-y-2 min-h-[200px] p-2 rounded-xl transition-colors",
          isOver ? "bg-indigo-50/50" : "bg-gray-50/50"
        )}
      >
        <SortableContext
          items={features.map((f) => f._id)}
          strategy={verticalListSortingStrategy}
        >
          {features.map((feature) => (
            <FeatureCard key={feature._id} feature={feature} compact />
          ))}
        </SortableContext>
      </div>

      {showModal && (
        <CreateFeatureModal
          defaultStatus={status}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
