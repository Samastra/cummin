"use client";

import { MoreHorizontal, Plus, FolderOpen } from "lucide-react";
import TemplatesCard from "@/components/dashboard/TemplatesCard";

const workspaces = [
  { label: "App Store", active: true },
  { label: "Product Hunt", active: false },
  { label: "Social Media", active: false },
  { label: "Marketing", active: false },
  { label: "Campaigns", active: false },
];

const projects = [
  { name: "Fitness App — App Store Shots", date: "Mar 12, 2026", status: "Completed" },
  { name: "SaaS Landing — Product Hunt", date: "Mar 10, 2026", status: "In Progress" },
  { name: "Meal Planner — Social Campaign", date: "Mar 8, 2026", status: "Draft" },
];

export default function DashboardPage() {
  return (
    <div className="relative flex flex-col px-8 pt-8 pb-12 font-[family-name:var(--font-space-grotesk)]">
      {/* Greeting */}
      <div className="mb-6">
        <h1 className="text-3xl font-medium text-muted-foreground">
          Hello, User
        </h1>
        <p className="mt-1 text-xl font-semibold text-foreground">
          How can I help you?
        </p>
      </div>

      {/* Workspaces */}
      <div className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-medium text-muted-foreground">
            Workspaces
          </p>
          <button className="text-muted-foreground hover:text-foreground">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {workspaces.map((ws) => (
            <button
              key={ws.label}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                ws.active
                  ? "bg-primary text-primary-foreground"
                  : "border border-white/[0.08] bg-transparent text-muted-foreground hover:border-white/[0.15] hover:text-foreground"
              }`}
            >
              {ws.label}
            </button>
          ))}
        </div>
      </div>

      {/* Templates */}
      <TemplatesCard />

      {/* Projects */}
      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-foreground">Projects</h3>
          <div className="flex items-center gap-2">
            <button className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground">
              <Plus className="h-4 w-4" />
            </button>
            <button className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground">
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {projects.map((project) => (
            <div
              key={project.name}
              className="group flex cursor-pointer items-center gap-4 rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3.5 transition-all duration-200 hover:border-white/[0.1] hover:bg-white/[0.04]"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.06]">
                <FolderOpen className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">
                  {project.name}
                </p>
                <p className="text-xs text-muted-foreground">{project.date}</p>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                  project.status === "Completed"
                    ? "bg-emerald-500/10 text-emerald-400"
                    : project.status === "In Progress"
                    ? "bg-primary/10 text-primary"
                    : "bg-white/[0.06] text-muted-foreground"
                }`}
              >
                {project.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
