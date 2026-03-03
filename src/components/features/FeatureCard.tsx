"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Id } from "@/convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { GripVertical, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FeatureCardProps {
  feature: {
    _id: Id<"features">;
    name: string;
    description: string;
    status: string;
  };
  compact?: boolean;
}

export function FeatureCard({ feature, compact = false }: FeatureCardProps) {
  const remove = useMutation(api.features.remove);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: feature._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group bg-white border border-gray-100 rounded-xl p-3 shadow-soft hover:shadow-card transition-all",
        isDragging && "opacity-50 shadow-card ring-2 ring-indigo-300"
      )}
    >
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          className="mt-0.5 p-0.5 text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing shrink-0"
          aria-label="Drag"
        >
          <GripVertical size={14} />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 leading-snug" style={{ fontFamily: "var(--font-heading)" }}>
            {feature.name}
          </p>
          {!compact && feature.description && (
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">{feature.description}</p>
          )}
        </div>
        <button
          onClick={() => remove({ featureId: feature._id })}
          className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-500 rounded-lg transition-all shrink-0"
        >
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}
