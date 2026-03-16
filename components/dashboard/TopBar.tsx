"use client";

import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TopBar() {
  return (
    <div className="flex h-14 items-center justify-between border-b border-white/[0.06] px-6 font-[family-name:var(--font-space-grotesk)]">
      {/* Search */}
      <div className="relative flex max-w-md flex-1 items-center">
        <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search..."
          className="h-9 w-full rounded-lg border border-white/[0.06] bg-white/[0.03] pl-9 pr-14 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none transition-colors focus:border-white/[0.12] focus:bg-white/[0.05]"
        />
        <div className="absolute right-3 flex items-center gap-0.5">
          <kbd className="rounded border border-white/[0.1] bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-muted-foreground">
            ⌘
          </kbd>
          <kbd className="rounded border border-white/[0.1] bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-muted-foreground">
            K
          </kbd>
        </div>
      </div>

      {/* Right Actions */}
      <Button
        className="h-9 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/80"
      >
        Create
      </Button>
    </div>
  );
}
