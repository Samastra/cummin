"use client";

import { useEffect, useState } from "react";
import { useWorkspace } from "./WorkspaceProvider";
import * as fabric from "fabric";
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  Eye,
  Droplet,
  Maximize,
} from "lucide-react";

export default function PropertiesPanel() {
  const { activeObject, canvasRef } = useWorkspace();
  const [props, setProps] = useState({
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    rotation: 0,
    opacity: 100,
    fill: "#ffffff",
    fontFamily: "Space Grotesk, sans-serif",
    fontSize: 16,
    fontWeight: "normal",
    textAlign: "left",
  });

  // Sync state from active object
  useEffect(() => {
    if (!activeObject) return;

    const updateState = () => {
      setProps({
        x: Math.round(activeObject.left || 0),
        y: Math.round(activeObject.top || 0),
        w: Math.round(activeObject.getScaledWidth() || 0),
        h: Math.round(activeObject.getScaledHeight() || 0),
        rotation: Math.round(activeObject.angle || 0),
        opacity: Math.round((activeObject.opacity || 1) * 100),
        fill: (activeObject.fill as string) || "#ffffff",
        fontFamily: (activeObject as fabric.IText).fontFamily || "Space Grotesk, sans-serif",
        fontSize: (activeObject as fabric.IText).fontSize || 16,
        fontWeight: ((activeObject as fabric.IText).fontWeight as string) || "normal",
        textAlign: (activeObject as fabric.IText).textAlign || "left",
      });
    };

    updateState();
    activeObject.on("modified", updateState);
    activeObject.on("scaling", updateState);
    activeObject.on("moving", updateState);
    activeObject.on("rotating", updateState);

    return () => {
      activeObject.off("modified", updateState);
      activeObject.off("scaling", updateState);
      activeObject.off("moving", updateState);
      activeObject.off("rotating", updateState);
    };
  }, [activeObject]);

  const handleChange = (key: string, value: any) => {
    if (!activeObject || !canvasRef.current) return;
    activeObject.set(key, value);
    canvasRef.current.requestRenderAll();
    setProps((p) => ({ ...p, [key]: value }));
  };

  const handleGeometryChange = (key: 'left' | 'top' | 'width' | 'height' | 'angle', value: number) => {
    if (!activeObject || !canvasRef.current) return;
    if (key === 'width') {
      activeObject.set({ scaleX: 1, width: value });
    } else if (key === 'height') {
      activeObject.set({ scaleY: 1, height: value });
    } else {
      activeObject.set(key, value);
    }
    canvasRef.current.requestRenderAll();
  };

  const isText = activeObject?.type === "i-text" || activeObject?.type === "text";
  const disabled = !activeObject;

  // Render floating card
  return (
    <div className={`absolute right-6 top-1/2 z-20 flex max-h-[85vh] w-[280px] -translate-y-1/2 flex-col overflow-y-auto rounded-2xl border border-white/[0.06] bg-[#0d0d0d]/90 font-[family-name:var(--font-space-grotesk)] shadow-2xl backdrop-blur-xl [&::-webkit-scrollbar]:hidden transition-opacity duration-300 ${disabled ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
      
      {/* Header */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/[0.06] px-4">
        <span className="text-xs font-semibold text-foreground">Design</span>
      </div>

      <div className="flex flex-col gap-6 p-4">
        
        {/* --- POSITION & ALIGNMENT --- */}
        <div className="flex flex-col gap-3">
          <span className="text-[11px] font-semibold text-foreground">Position</span>
          <div className="flex justify-between rounded-md bg-white/[0.04] p-1">
            <button disabled={disabled} className="flex h-7 w-7 flex-1 items-center justify-center rounded text-muted-foreground hover:bg-white/[0.06] hover:text-foreground">
              <AlignLeft className="h-3.5 w-3.5" />
            </button>
            <button disabled={disabled} className="flex h-7 w-7 flex-1 items-center justify-center rounded text-muted-foreground hover:bg-white/[0.06] hover:text-foreground">
              <AlignCenter className="h-3.5 w-3.5" />
            </button>
            <button disabled={disabled} className="flex h-7 w-7 flex-1 items-center justify-center rounded text-muted-foreground hover:bg-white/[0.06] hover:text-foreground">
              <AlignRight className="h-3.5 w-3.5" />
            </button>
            <div className="mx-1 my-1 w-px bg-white/[0.06]" />
            <button disabled={disabled} className="flex h-7 w-7 flex-1 items-center justify-center rounded text-muted-foreground hover:bg-white/[0.06] hover:text-foreground">
              <AlignVerticalJustifyStart className="h-3.5 w-3.5" />
            </button>
            <button disabled={disabled} className="flex h-7 w-7 flex-1 items-center justify-center rounded text-muted-foreground hover:bg-white/[0.06] hover:text-foreground">
              <AlignVerticalJustifyCenter className="h-3.5 w-3.5" />
            </button>
            <button disabled={disabled} className="flex h-7 w-7 flex-1 items-center justify-center rounded text-muted-foreground hover:bg-white/[0.06] hover:text-foreground">
              <AlignVerticalJustifyEnd className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex gap-2">
            <div className="flex flex-1 items-center rounded-md bg-white/[0.04] px-2 py-1.5 focus-within:ring-1 focus-within:ring-primary">
              <span className="w-4 text-[10px] text-muted-foreground">X</span>
              <input
                disabled={disabled}
                type="number"
                value={disabled ? "" : props.x}
                onChange={(e) => handleGeometryChange("left", Number(e.target.value))}
                className="w-full bg-transparent text-xs text-foreground outline-none disabled:opacity-50"
              />
            </div>
            <div className="flex flex-1 items-center rounded-md bg-white/[0.04] px-2 py-1.5 focus-within:ring-1 focus-within:ring-primary">
              <span className="w-4 text-[10px] text-muted-foreground">Y</span>
              <input
                disabled={disabled}
                type="number"
                value={disabled ? "" : props.y}
                onChange={(e) => handleGeometryChange("top", Number(e.target.value))}
                className="w-full bg-transparent text-xs text-foreground outline-none disabled:opacity-50"
              />
            </div>
            <div className="flex flex-1 items-center rounded-md bg-white/[0.04] px-2 py-1.5 focus-within:ring-1 focus-within:ring-primary">
              <span className="w-4 text-[10px] text-muted-foreground">°</span>
              <input
                disabled={disabled}
                type="number"
                value={disabled ? "" : props.rotation}
                onChange={(e) => handleGeometryChange("angle", Number(e.target.value))}
                className="w-full bg-transparent text-xs text-foreground outline-none disabled:opacity-50"
              />
            </div>
          </div>
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* --- LAYOUT / SIZE --- */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-foreground">Layout</span>
            <Maximize className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <div className="flex gap-2">
            <div className="flex flex-1 items-center rounded-md bg-white/[0.04] px-2 py-1.5 focus-within:ring-1 focus-within:ring-primary">
              <span className="w-4 text-[10px] text-muted-foreground">W</span>
              <input
                disabled={disabled}
                type="number"
                value={disabled ? "" : props.w}
                onChange={(e) => handleGeometryChange("width", Number(e.target.value))}
                className="w-full bg-transparent text-xs text-foreground outline-none disabled:opacity-50"
              />
            </div>
            <div className="flex flex-1 items-center rounded-md bg-white/[0.04] px-2 py-1.5 focus-within:ring-1 focus-within:ring-primary">
              <span className="w-4 text-[10px] text-muted-foreground">H</span>
              <input
                disabled={disabled}
                type="number"
                value={disabled ? "" : props.h}
                onChange={(e) => handleGeometryChange("height", Number(e.target.value))}
                className="w-full bg-transparent text-xs text-foreground outline-none disabled:opacity-50"
              />
            </div>
          </div>
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* --- TEXT (if applicable) --- */}
        {(!disabled && isText) && (
          <>
            <div className="flex flex-col gap-3">
              <span className="text-[11px] font-semibold text-foreground">Text</span>
              
              <div className="flex flex-col gap-2">
                <select
                  value={props.fontFamily}
                  onChange={(e) => handleChange("fontFamily", e.target.value)}
                  className="w-full appearance-none rounded-md bg-white/[0.04] px-3 py-1.5 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="Space Grotesk, sans-serif">Space Grotesk</option>
                  <option value="Inter, sans-serif">Inter</option>
                  <option value="Arial, sans-serif">Arial</option>
                </select>

                <div className="flex gap-2">
                  <select
                    value={props.fontWeight}
                    onChange={(e) => handleChange("fontWeight", e.target.value)}
                    className="flex-1 appearance-none rounded-md bg-white/[0.04] px-3 py-1.5 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="normal">Regular</option>
                    <option value="bold">Bold</option>
                    <option value="900">Black</option>
                  </select>

                  <div className="flex w-20 items-center rounded-md bg-white/[0.04] px-2 py-1.5 focus-within:ring-1 focus-within:ring-primary">
                    <input
                      type="number"
                      value={props.fontSize}
                      onChange={(e) => handleChange("fontSize", Number(e.target.value))}
                      className="w-full bg-transparent text-xs text-foreground outline-none"
                    />
                  </div>
                </div>

                <div className="flex rounded-md bg-white/[0.04] p-1">
                  {["left", "center", "right", "justify"].map((align) => (
                    <button
                      key={align}
                      onClick={() => handleChange("textAlign", align)}
                      className={`flex h-6 flex-1 items-center justify-center rounded transition-colors ${
                        props.textAlign === align
                          ? "bg-white/[0.1] text-foreground"
                          : "text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
                      }`}
                      title={`Align ${align}`}
                    >
                      <span className="text-[10px] uppercase">{align[0]}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="h-px bg-white/[0.06]" />
          </>
        )}

        {/* --- APPEARANCE --- */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-foreground">Appearance</span>
            <div className="flex gap-2">
              <Eye className="h-3.5 w-3.5 text-muted-foreground" />
              <Droplet className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
          </div>
          
          <div className="flex items-center gap-2">
             <div className="flex flex-1 items-center rounded-md bg-white/[0.04] px-2 py-1.5 focus-within:ring-1 focus-within:ring-primary">
              <span className="w-8 text-[10px] text-muted-foreground">Opacity</span>
              <input
                disabled={disabled}
                type="number"
                min="0"
                max="100"
                value={disabled ? "" : props.opacity}
                onChange={(e) => handleChange("opacity", Number(e.target.value) / 100)}
                className="w-full bg-transparent text-right text-xs text-foreground outline-none disabled:opacity-50"
              />
              <span className="pl-1 text-xs text-muted-foreground">%</span>
            </div>
          </div>
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* --- FILL --- */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-foreground">Fill</span>
          </div>
          <div className="flex items-center gap-3">
            <div
              className={`h-6 w-6 rounded border border-white/[0.1] ${disabled ? 'opacity-20' : ''}`}
              style={{ backgroundColor: disabled ? 'transparent' : props.fill }}
            />
            <div className="flex flex-1 items-center rounded-md bg-white/[0.04] px-2 py-1.5 focus-within:ring-1 focus-within:ring-primary">
              <input
                disabled={disabled}
                type="text"
                value={disabled ? "" : props.fill}
                onChange={(e) => handleChange("fill", e.target.value)}
                className="w-full bg-transparent text-xs uppercase text-foreground outline-none disabled:opacity-50"
              />
            </div>
            <span className="text-xs text-muted-foreground">100%</span>
          </div>
        </div>
        
        {/* Render placeholder rows if disabled so layout stays consistent */}
        {disabled && Array.from({length: 4}).map((_, i) => (
             <div key={i} className="h-10 rounded-md bg-white/[0.02]" />
        ))}

      </div>
    </div>
  );
}
