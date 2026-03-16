"use client";

import { useRef } from "react";
import { MousePointer2, Type, Square, Image as ImageIcon } from "lucide-react";
import { useWorkspace } from "./WorkspaceProvider";

export default function Toolbar() {
  const { addText, addRect, addImage, canvasRef } = useWorkspace();
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  return (
    <div className="absolute left-6 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-2 rounded-2xl border border-white/[0.06] bg-[#0d0d0d]/90 p-2 backdrop-blur-xl">
      <button
        onClick={handleSelectTool}
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.08] text-foreground transition-colors hover:bg-white/[0.12]"
        title="Select"
      >
        <MousePointer2 className="h-5 w-5" />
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
        onClick={() => fileInputRef.current?.click()}
        className="group flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground"
        title="Image"
      >
        <ImageIcon className="h-5 w-5 transition-transform group-hover:scale-110" />
      </button>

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
