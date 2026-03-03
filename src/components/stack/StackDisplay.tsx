"use client";

import { cn } from "@/lib/utils";

interface StackDisplayProps {
  stack: {
    builder: string[];
    frontend: string[];
    backend: string[];
    database: string[];
    authentication: string[];
    apis: string[];
  };
}

const CATEGORY_LABELS: Record<string, string> = {
  builder: "Builder",
  frontend: "Frontend",
  backend: "Backend",
  database: "Database",
  authentication: "Authentication",
  apis: "APIs",
};

const CATEGORY_COLORS: Record<string, string> = {
  builder: "bg-purple-50 text-purple-700",
  frontend: "bg-blue-50 text-blue-700",
  backend: "bg-green-50 text-green-700",
  database: "bg-amber-50 text-amber-700",
  authentication: "bg-red-50 text-red-700",
  apis: "bg-indigo-50 text-indigo-700",
};

export function StackDisplay({ stack }: StackDisplayProps) {
  const categories = Object.entries(stack) as [keyof typeof stack, string[]][];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {categories.map(([key, tags]) => (
        <div key={key} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-soft">
          <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">
            {CATEGORY_LABELS[key]}
          </h3>
          {tags.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    "text-sm font-medium px-3 py-1 rounded-lg",
                    CATEGORY_COLORS[key]
                  )}
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 italic">Not specified</p>
          )}
        </div>
      ))}
    </div>
  );
}
