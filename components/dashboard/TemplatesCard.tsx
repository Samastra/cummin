"use client";

import { Calendar, ListChecks, Plus, MoreHorizontal } from "lucide-react";

const templates = [
  {
    icon: Calendar,
    title: "Create App Store screenshots for this week's release",
  },
  {
    icon: ListChecks,
    title: "Generate Product Hunt launch visuals",
    dots: ["bg-primary", "bg-blue-500", "bg-emerald-500"],
  },
];

export default function TemplatesCard() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.02] font-[family-name:var(--font-space-grotesk)]">
      {/* Rainbow/gradient top border */}
      <div className="h-[2px] w-full bg-gradient-to-r from-pink-500 via-primary to-green-400 opacity-80" />

      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-4 pb-3">
        <h3 className="text-base font-semibold text-foreground">Templates</h3>
        <div className="flex items-center gap-2">
          <button className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground">
            <Plus className="h-4 w-4" />
          </button>
          <button className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Template Items Grid */}
      <div className="grid grid-cols-3 gap-3 px-5 pb-5">
        {templates.map((template, i) => (
          <div
            key={i}
            className="group flex cursor-pointer flex-col justify-between rounded-xl border border-white/[0.04] bg-white/[0.02] p-4 transition-all duration-200 hover:border-white/[0.1] hover:bg-white/[0.04]"
          >
            <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.06]">
              <template.icon className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm leading-snug text-muted-foreground group-hover:text-foreground">
              {template.title}
            </p>
            {template.dots && (
              <div className="mt-3 flex items-center gap-1">
                {template.dots.map((dot, j) => (
                  <span
                    key={j}
                    className={`h-4 w-4 rounded-full ${dot}`}
                  />
                ))}
              </div>
            )}
          </div>
        ))}

        {/* Add New Template Card */}
        <div className="group flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-white/[0.06] bg-transparent transition-all duration-200 hover:border-white/[0.12] hover:bg-white/[0.02]">
          <Plus className="h-6 w-6 text-muted-foreground/40 transition-colors group-hover:text-muted-foreground" />
        </div>
      </div>
    </div>
  );
}
