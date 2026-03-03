"use client";

import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { KanbanColumn } from "./KanbanColumn";

type Status = "backlog" | "todo" | "in_progress" | "testing" | "done";

const STATUSES: Status[] = ["backlog", "todo", "in_progress", "testing", "done"];

interface KanbanViewProps {
  features: {
    _id: Id<"features">;
    name: string;
    description: string;
    status: string;
    order: number;
    releaseId?: Id<"releases">;
  }[];
}

export function KanbanView({ features }: KanbanViewProps) {
  const reorder = useMutation(api.features.reorder);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const featureId = active.id as Id<"features">;
    const newStatus = over.id as Status;

    if (!STATUSES.includes(newStatus)) return;

    const feature = features.find((f) => f._id === featureId);
    if (!feature || feature.status === newStatus) return;

    await reorder({
      featureId,
      releaseId: feature.releaseId,
      status: newStatus,
      order: Date.now(),
    });
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STATUSES.map((status) => (
          <div key={status} className="flex-1 min-w-[180px]">
            <KanbanColumn
              status={status}
              features={features.filter((f) => f.status === status).sort((a, b) => a.order - b.order)}
            />
          </div>
        ))}
      </div>
    </DndContext>
  );
}
