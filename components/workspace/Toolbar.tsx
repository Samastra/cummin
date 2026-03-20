"use client";

import { MousePointer2, Type, Square, Circle, Image as ImageIcon, Layout, Smartphone } from "lucide-react";
import { useWorkspace } from "./WorkspaceProvider";
import { useState, useRef } from "react";
import PresetsMenu from "./PresetsMenu";
import MockupsPanel from "./MockupsPanel";

export default function Toolbar() {
  const { addText, addRect, addCircle, addImage, addArtboard, removeArtboard, artboards, canvasRef } = useWorkspace();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showPresets, setShowPresets] = useState(false);
  const [showMockups, setShowMockups] = useState(false);
  console.log("Toolbar Rendered: showMockups =", showMockups);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (f) => {
      const dataUrl = f.target?.result as string;
      addImage(dataUrl);
    };
    reader.readAsDataURL(file);
    e.target.value = ""; // Reset input
  };

  const handleSelectTool = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.defaultCursor = "default";
    canvas.isDrawingMode = false;
  };

  const handleAddArtboard = () => {
    setShowPresets(!showPresets);
  };

  return (
    <div className="absolute left-6 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-2 rounded-2xl border border-white/[0.06] bg-[#0d0d0d]/90 p-2 backdrop-blur-xl">
      <button
        onClick={handleSelectTool}
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.08] text-foreground transition-colors hover:bg-white/[0.12]"
        title="Select"
      >
        <MousePointer2 className="h-5 w-5" />
      </button>

      <button
        onClick={() => {
          setShowMockups(!showMockups);
          setShowPresets(false);
        }}
        className={`group flex h-10 w-10 flex-col items-center justify-center rounded-xl transition-colors ${
          showMockups 
            ? "bg-primary text-white" 
            : "text-muted-foreground hover:bg-white/[0.08] hover:text-foreground border border-primary/20"
        }`}
        title="Mockups"
        id="mockup-tool-button"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect width="14" height="20" x="5" y="2" rx="2" ry="2"/>
          <path d="M12 18h.01"/>
        </svg>
      </button>

      <div className="mx-2 my-1 h-px bg-white/[0.06]" />

      <button
        onClick={addText}
        className="group flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground"
        title="Text"
      >
        <Type className="h-5 w-5 transition-transform group-hover:scale-110" />
      </button>


      <button
        onClick={addRect}
        className="group flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground"
        title="Rectangle"
      >
        <Square className="h-5 w-5 transition-transform group-hover:scale-110" />
      </button>

      <button
        onClick={addCircle}
        className="group flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground"
        title="Circle"
      >
        <Circle className="h-5 w-5 transition-transform group-hover:scale-110" />
      </button>

      <button
        onClick={() => fileInputRef.current?.click()}
        className="group flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground"
        title="Image"
      >
        <ImageIcon className="h-5 w-5 transition-transform group-hover:scale-110" />
      </button>

      <div className="mx-2 my-1 h-px bg-white/[0.06]" />


      <button
        onClick={() => {
          setShowPresets(!showPresets);
          setShowMockups(false);
        }}
        className={`group flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
          showPresets 
            ? "bg-primary text-white" 
            : "text-muted-foreground hover:bg-white/[0.08] hover:text-foreground"
        }`}
        title="Artboard Tools"
      >
        <Layout className="h-5 w-5 transition-transform group-hover:scale-110" />
      </button>

      {showPresets && (
        <PresetsMenu onClose={() => setShowPresets(false)} />
      )}

      {showMockups && (
        <MockupsPanel onClose={() => setShowMockups(false)} />
      )}

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImageUpload}
        accept="image/*"
        className="hidden"
      />
    </div>
  );
}
