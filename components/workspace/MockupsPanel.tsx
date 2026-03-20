"use client";

import { useWorkspace } from "./WorkspaceProvider";
import { MOCKUP_STYLES, MockupStyle } from "@/lib/mockup-templates";
import { Smartphone, Box, Maximize, X } from "lucide-react";

interface MockupsPanelProps {
  onClose: () => void;
}

export default function MockupsPanel({ onClose }: MockupsPanelProps) {
  const { addMockup } = useWorkspace();

  const getIcon = (type: string) => {
    switch (type) {
      case "borderless": return <Maximize className="h-5 w-5" />;
      case "flat": return <Smartphone className="h-5 w-5" />;
      case "perspective": return <Box className="h-5 w-5" />;
      default: return <Smartphone className="h-5 w-5" />;
    }
  };

  return (
    <div className="absolute left-20 top-1/2 z-30 w-72 -translate-y-1/2 rounded-2xl border border-white/[0.06] bg-[#0d0d0d]/95 p-4 shadow-2xl backdrop-blur-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">Device Mockups</h3>
        <button 
          onClick={onClose}
          className="rounded-lg p-1 text-muted-foreground hover:bg-white/[0.08] hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {MOCKUP_STYLES.map((style) => (
          <button
            key={style.id}
            onClick={() => {
              addMockup(style);
              onClose();
            }}
            className="group flex items-center gap-3 rounded-xl border border-white/[0.04] bg-white/[0.02] p-3 transition-all hover:border-primary/50 hover:bg-white/[0.06]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.06] text-muted-foreground transition-colors group-hover:bg-primary/20 group-hover:text-primary">
              {getIcon(style.type)}
            </div>
            <div className="flex flex-col items-start">
              <span className="text-sm font-medium text-foreground">{style.name}</span>
              <span className="text-xs text-muted-foreground capitalize">{style.type} style</span>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-xl bg-orange-500/10 p-3 border border-orange-500/20">
        <p className="text-[11px] text-orange-200/70 leading-relaxed">
          Tip: Once added, double-click the screen area to upload your app design.
        </p>
      </div>
    </div>
  );
}
