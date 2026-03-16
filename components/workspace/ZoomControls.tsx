"use client";

import { Minus, Plus, Maximize2 } from "lucide-react";
import { useWorkspace } from "./WorkspaceProvider";

export default function ZoomControls() {
  const { zoom, setZoom, fitToScreen } = useWorkspace();
  const percentage = Math.round(zoom * 100);

  return (
    <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-xl border border-white/[0.06] bg-[#0d0d0d]/90 px-2 py-1 font-[family-name:var(--font-space-grotesk)] backdrop-blur-xl">
      <button
        onClick={() => setZoom(zoom - 0.1)}
        className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-12 text-center text-xs text-muted-foreground">
        {percentage}%
      </span>
      <button
        onClick={() => setZoom(zoom + 0.1)}
        className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
      <div className="mx-1 h-4 w-px bg-white/[0.08]" />
      <button
        onClick={fitToScreen}
        className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
      >
        <Maximize2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
