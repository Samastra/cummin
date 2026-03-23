"use client";

import Link from "next/link";
import {
  LayoutGrid,
  Bookmark,
  FileText,
  Settings,
  Plus,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const mainNav = [
  { label: "Templates", icon: LayoutGrid, href: "#" },
  { label: "Saved Projects", icon: Bookmark, href: "#" },
  { label: "Brand Soul", icon: FileText, href: "/dashboard/brand-soul" },
  { label: "Settings", icon: Settings, href: "#" },
];

const topics = [
  { label: "App Store", color: "bg-orange-500" },
  { label: "Product Hunt", color: "bg-emerald-500" },
  { label: "Campaigns", color: "bg-violet-500" },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 bottom-0 z-40 flex w-[240px] flex-col border-r border-white/[0.06] bg-[oklch(0.06_0_0)] font-[family-name:var(--font-space-grotesk)]">
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 pt-5 pb-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary via-orange-400 to-yellow-500">
          <span className="text-xs font-bold text-white">C</span>
        </div>
        <div>
          <p className="text-sm font-bold text-foreground">cummin</p>
          <p className="text-[10px] text-muted-foreground">Design Environment</p>
        </div>
      </div>

      {/* New Project Button */}
      <div className="px-3 pb-4">
        <Button
          variant="outline"
          className="h-9 w-full justify-center gap-2 rounded-lg border-white/[0.08] bg-white/[0.03] text-sm text-foreground hover:bg-white/[0.06]"
        >
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>

      {/* Main Nav */}
      <div className="flex-1 overflow-y-auto px-3">
        <p className="mb-1 px-2 text-[10px] font-medium uppercase tracking-widest text-muted-foreground/60">
          Main
        </p>
        <nav className="flex flex-col gap-0.5">
          {mainNav.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors duration-150 hover:bg-white/[0.05] hover:text-foreground"
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Topics */}
        <p className="mb-1 mt-6 px-2 text-[10px] font-medium uppercase tracking-widest text-muted-foreground/60">
          Topics
        </p>
        <div className="flex flex-col gap-0.5">
          {topics.map((topic) => (
            <Link
              key={topic.label}
              href="#"
              className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors duration-150 hover:bg-white/[0.05] hover:text-foreground"
            >
              <span
                className={`h-3.5 w-1 rounded-full ${topic.color}`}
              />
              {topic.label}
            </Link>
          ))}
        </div>

        <button className="mt-2 flex items-center gap-2 px-2 py-1.5 text-xs text-muted-foreground/60 transition-colors hover:text-muted-foreground">
          <Plus className="h-3.5 w-3.5" />
          Add topic
        </button>
      </div>

      {/* User Profile */}
      <div className="border-t border-white/[0.06] px-3 py-3">
        <button className="flex w-full items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.05]">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-orange-400">
            <span className="text-xs font-bold text-white">U</span>
          </div>
          <div className="flex-1 text-left">
            <p className="text-sm font-medium text-foreground">User</p>
            <p className="text-[10px] text-muted-foreground">user@email.com</p>
          </div>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>
    </aside>
  );
}
