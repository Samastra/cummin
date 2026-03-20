"use client";

import { useEffect, useRef } from "react";
import {
  WorkspaceProvider,
  useWorkspace,
} from "@/components/workspace/WorkspaceProvider";
import Canvas from "@/components/workspace/Canvas";
import Toolbar from "@/components/workspace/Toolbar";
import PropertiesPanel from "@/components/workspace/PropertiesPanel";
import AIPromptBar from "@/components/workspace/AIPromptBar";
import ArtboardQuickAdd from "@/components/workspace/ArtboardQuickAdd";
import { ArrowLeft, Download } from "lucide-react";
import Link from "next/link";

function WorkspaceContent() {
  const { addArtboard, canvasRef } = useWorkspace();
  const hasCreatedArtboards = useRef(false);

  useEffect(() => {
    if (hasCreatedArtboards.current) return;

    let attempts = 0;
    // Wait for canvas to be ready
    const interval = setInterval(() => {
      attempts++;
      // @ts-ignore - access the ref directly to avoid stale state in interval
      const currentArtboards = canvasRef.current && (window as any).artboardsCount;
      
      if (canvasRef.current) {
        clearInterval(interval);
        hasCreatedArtboards.current = true;
        
        // Only add default if none exist (robust against re-mounts)
        // We'll rely on the Provider's internal state to decide.
        // For simplicity, we can check if the canvas is empty of artboards.
        const objects = canvasRef.current.getObjects();
        const hasArtboards = objects.some(o => (o as any).artboardId);
        
        if (!hasArtboards) {
          addArtboard("Screen 1", 1290, 2796);
        }
      } else if (attempts > 50) {
        clearInterval(interval);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [addArtboard, canvasRef]);

  return (
    <div className="relative h-full w-full">
      {/* Top bar — minimal */}
      <div className="absolute top-3 left-3 z-20 font-[family-name:var(--font-space-grotesk)]">
        <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0d0d0d]/90 px-3 py-2 backdrop-blur-xl">
          <Link
            href="/dashboard"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <span className="text-sm font-medium text-foreground">
            Untitled Project
          </span>
          <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] text-muted-foreground">
            iPhone 6.7&quot; — App Store
          </span>

          <div className="mx-1 h-4 w-px bg-white/[0.06]" />

          <button 
            title="Export Artboards"
            onClick={async () => {
              // @ts-ignore
              if (window.exportArtboards) await window.exportArtboards();
            }}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-primary transition-all hover:bg-white/[0.08] hover:scale-110 active:scale-95"
          >
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Canvas fills entire space */}
      <Canvas />

      {/* Floating Toolbar (Left) */}
      <Toolbar />

      {/* Floating Properties Panel (Right) */}
      <PropertiesPanel />

      {/* AI Prompt Bar (Bottom) */}
      <AIPromptBar />

      {/* Contextual Artboard Controls */}
      <ArtboardQuickAdd />
    </div>
  );
}

export default function WorkspacePage() {
  return (
    <WorkspaceProvider>
      <WorkspaceContent />
    </WorkspaceProvider>
  );
}
