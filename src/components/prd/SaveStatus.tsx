"use client";

interface SaveStatusProps {
  status: "idle" | "saving" | "saved";
  lastSavedAt: Date | null;
}

export function SaveStatus({ status, lastSavedAt }: SaveStatusProps) {
  if (status === "saving") {
    return <span className="text-xs text-amber-500">Saving...</span>;
  }
  if (status === "saved" && lastSavedAt) {
    const time = lastSavedAt.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    return <span className="text-xs text-green-600">Last saved at {time}</span>;
  }
  return null;
}
