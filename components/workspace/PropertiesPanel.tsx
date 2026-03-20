"use client";

import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import {
  useWorkspace,
  DISPLAY_SCALE,
} from "./WorkspaceProvider";
import { ARTBOARD_PRESETS, PRESET_CATEGORIES, getPresetsByCategory } from "@/lib/artboard-presets";
import * as fabric from "fabric";
import LayersPanel from "./LayersPanel";
import { HexColorPicker } from "react-colorful";
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  AlignHorizontalDistributeCenter,
  AlignVerticalDistributeCenter,
  ChevronDown,
  ChevronUp,
  X,
  Plus,
  Eye,
  Droplet,
  Maximize,
  Layout as LayoutIcon,
  Layers,
  Trash2,
  Copy,
  MoveRight,
  Circle,
  Image as ImageIcon,
} from "lucide-react";

const SWATCHES = [
  "#FF0000", "#FF7F00", "#FFFF00", "#00FF00", "#0000FF", "#4B0082", "#9400D3",
  "#FFFFFF", "#F5F5F5", "#CCCCCC", "#999999", "#666666", "#333333", "#000000",
  "#FFB6C1", "#87CEEB", "#98FB98", "#DDA0DD", "#F0E68C", "#E6E6FA", "#FFE4E1",
];

// Premium Number Input Component
function NumberInput({
  label,
  value,
  onChange,
  disabled,
  suffix = "",
  fullWidthLabel = false,
}: {
  label: string;
  value: number | string;
  onChange: (val: number) => void;
  disabled: boolean;
  suffix?: string;
  fullWidthLabel?: boolean;
}) {
  const handleIncrement = () => onChange(Number(value) + 1);
  const handleDecrement = () => onChange(Number(value) - 1);

  return (
    <div className="flex h-9 flex-1 items-center justify-between rounded-lg border border-transparent bg-white/[0.04] px-2.5 text-xs transition-colors focus-within:border-white/[0.1] hover:bg-white/[0.06]">
      <div className="flex h-full flex-1 items-center gap-2">
        <span
          className={`text-[10px] uppercase text-muted-foreground ${
            fullWidthLabel ? "w-12" : ""
          }`}
        >
          {label}
        </span>
        <input
          disabled={disabled}
          type="number"
          value={disabled ? "" : value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full bg-transparent text-foreground outline-none disabled:opacity-50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          style={fullWidthLabel ? { textAlign: "right", paddingRight: "4px" } : {}}
        />
        {suffix && (
          <span className="text-[10px] text-muted-foreground">{suffix}</span>
        )}
      </div>
      <div className="ml-2 flex flex-col items-center justify-center rounded bg-white/[0.08] px-0.5 py-0.5">
        <button
          disabled={disabled}
          onClick={handleIncrement}
          className="text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
        >
          <ChevronUp className="h-2.5 w-2.5" />
        </button>
        <button
          disabled={disabled}
          onClick={handleDecrement}
          className="text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
        >
          <ChevronDown className="h-2.5 w-2.5" />
        </button>
      </div>
    </div>
  );
}

// Custom Slider Component
function SliderInput({
  value,
  onChange,
  disabled,
  max = 100,
  suffix = "%",
}: {
  value: number;
  onChange: (val: number) => void;
  disabled: boolean;
  max?: number;
  suffix?: string;
}) {
  return (
    <div className="flex h-9 flex-1 items-center justify-between rounded-lg border border-transparent bg-white/[0.04] px-3 text-xs transition-colors focus-within:border-white/[0.1] hover:bg-white/[0.06]">
      <div className="flex w-full items-center gap-3">
        <input
          type="range"
          min="0"
          max={max}
          value={disabled ? 0 : value}
          onChange={(e) => onChange(Number(e.target.value))}
          disabled={disabled}
          className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/[0.1] outline-none disabled:cursor-not-allowed [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
        />
        <div className="flex w-12 items-center justify-end font-medium">
          <input
            disabled={disabled}
            type="number"
            value={disabled ? "" : value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full bg-transparent text-right outline-none disabled:opacity-50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          {suffix && <span className="text-muted-foreground ml-0.5">{suffix}</span>}
        </div>
      </div>
    </div>
  );
}

// --- GRADIENT PICKER SUB-COMPONENT ---
function GradientPicker({
  state,
  onChange,
}: {
  state: {
    type: "linear" | "radial";
    angle: number;
    stops: { offset: number; color: string }[];
    activeIndex: number;
  };
  onChange: (newState: any) => void;
}) {
  const stripRef = useRef<HTMLDivElement>(null);

  const handleAddStop = (e: React.MouseEvent) => {
    if (!stripRef.current) return;
    const rect = stripRef.current.getBoundingClientRect();
    const offset = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    
    const newStops = [...state.stops, { offset, color: state.stops[state.activeIndex].color }]
      .sort((a, b) => a.offset - b.offset);
    
    onChange({ ...state, stops: newStops, activeIndex: newStops.findIndex(s => s.offset === offset) });
  };

  const handleStopDrag = (index: number, e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const move = (moveEvent: any) => {
      if (!stripRef.current) return;
      const rect = stripRef.current.getBoundingClientRect();
      const clientX = 'touches' in moveEvent ? moveEvent.touches[0].clientX : moveEvent.clientX;
      const offset = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      
      const newStops = [...state.stops];
      newStops[index] = { ...newStops[index], offset };
      onChange({ ...state, stops: newStops, activeIndex: index });
    };

    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('touchend', up);
    };

    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    window.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('touchend', up);
  };

  const handleRemoveStop = (index: number) => {
    if (state.stops.length <= 2) return;
    const newStops = state.stops.filter((_, i) => i !== index);
    onChange({ ...state, stops: newStops, activeIndex: Math.max(0, index - 1) });
  };

  const cssGradient = `linear-gradient(90deg, ${state.stops
    .map((s) => `${s.color} ${s.offset * 100}%`)
    .join(", ")})`;

  return (
    <div className="flex flex-col gap-4 p-4 pt-1">
      <div className="flex items-center justify-between gap-3">
        <div className="flex rounded-lg bg-white/[0.04] p-1">
          <button
            onClick={() => onChange({ ...state, type: "linear" })}
            className={`flex h-7 w-8 items-center justify-center rounded-md transition-colors ${
              state.type === "linear" ? "bg-white/[0.08] text-white" : "text-muted-foreground hover:text-white"
            }`}
            title="Linear Gradient"
          >
            <MoveRight className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onChange({ ...state, type: "radial" })}
            className={`flex h-7 w-8 items-center justify-center rounded-md transition-colors ${
              state.type === "radial" ? "bg-white/[0.08] text-white" : "text-muted-foreground hover:text-white"
            }`}
            title="Radial Gradient"
          >
            <Circle className="h-3.5 w-3.5" />
          </button>
        </div>
        
        {state.type === "linear" && (
          <div className="w-20">
            <NumberInput
              label="°"
              value={state.angle}
              onChange={(v) => onChange({ ...state, angle: v })}
              disabled={false}
              suffix=""
            />
          </div>
        )}
      </div>

      <div className="relative pt-4 pb-2">
        <div 
          ref={stripRef}
          className="h-3 w-full rounded-full cursor-crosshair border border-white/[0.08] shadow-inner"
          style={{ background: cssGradient }}
          onClick={handleAddStop}
        />
        {state.stops.map((stop, i) => (
          <div
            key={i}
            className={`absolute top-3.5 h-4 w-4 -translate-x-1/2 cursor-grab rounded-full border-2 bg-white shadow-md active:cursor-grabbing ${
              state.activeIndex === i ? "border-primary z-10 scale-110" : "border-white/50"
            }`}
            style={{ left: `${stop.offset * 100}%` }}
            onMouseDown={(e) => {
              e.stopPropagation();
              onChange({ ...state, activeIndex: i });
              handleStopDrag(i, e);
            }}
          >
             <div 
                className="h-full w-full rounded-full border border-black/10" 
                style={{ backgroundColor: stop.color }} 
              />
            {state.activeIndex === i && state.stops.length > 2 && (
              <button
                className="absolute -top-6 left-1/2 -translate-x-1/2 rounded bg-black/80 p-0.5 text-muted-foreground hover:text-white opacity-0 hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveStop(i);
                }}
              >
                <Trash2 className="h-2.5 w-2.5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PropertiesPanel() {
  const { 
    activeObject, 
    artboards, 
    canvasRef, 
    selectedArtboardId, 
    setSelectedArtboardId,
    updateArtboard,
    replaceMockupContent
  } = useWorkspace();

  const activeArtboard = selectedArtboardId 
    ? artboards.find(a => a.id === selectedArtboardId) 
    : null;

  const [props, setProps] = useState({
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    rotation: 0,
    opacity: 100,
    fill: "#ffffff",
    stroke: "",
    strokeWidth: 0,
    shadowColor: "#000000",
    shadowBlur: 10,
    shadowOffsetX: 0,
    shadowOffsetY: 4,
    cornerRadius: 0,
    fontFamily: "Space Grotesk, sans-serif",
    fontSize: 16,
    fontWeight: "normal",
    textAlign: "left",
  });
  const [lastType, setLastType] = useState<string | null>(null);
  const [showColorPicker, setShowColorPicker] = useState<{
    type: "fill" | "stroke" | "shadow" | "frame-bg";
    mode: "solid" | "gradient";
    top?: number;
    bottom?: number;
    right: number;
  } | false>(false);
  const colorPickerRef = useRef<HTMLDivElement>(null);
  const [showPresetPicker, setShowPresetPicker] = useState<any>(false);
  const presetPickerRef = useRef<HTMLDivElement>(null);
  const mockupFileInputRef = useRef<HTMLInputElement>(null);

  // Gradient state
  const [gradientState, setGradientState] = useState<{
    type: "linear" | "radial";
    angle: number;
    stops: { offset: number; color: string }[];
    activeIndex: number;
  }>({
    type: "linear",
    angle: 0,
    stops: [
      { offset: 0, color: "#ffffff" },
      { offset: 1, color: "#000000" },
    ],
    activeIndex: 0,
  });

  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"design" | "layers" | "assets">("design");

  // Close color picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (colorPickerRef.current && !colorPickerRef.current.contains(event.target as Node)) {
        setShowColorPicker(false);
      }
      if (presetPickerRef.current && !presetPickerRef.current.contains(event.target as Node)) {
        setShowPresetPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
        opacity: Math.round((activeObject.opacity ?? 1) * 100),
        fill: (activeObject.fill as string) || "#ffffff",
        stroke: (activeObject.stroke as string) || "",
        strokeWidth: activeObject.strokeWidth || 0,
        shadowColor: (activeObject.shadow as fabric.Shadow)?.color || "#000000",
        shadowBlur: (activeObject.shadow as fabric.Shadow)?.blur || 0,
        shadowOffsetX: (activeObject.shadow as fabric.Shadow)?.offsetX || 0,
        shadowOffsetY: (activeObject.shadow as fabric.Shadow)?.offsetY || 0,
        cornerRadius: (activeObject as fabric.Rect).rx || 0,
        fontFamily:
          (activeObject as fabric.IText).fontFamily ||
          "Space Grotesk, sans-serif",
        fontSize: Math.round((activeObject as fabric.IText).fontSize || 16),
        fontWeight:
          ((activeObject as fabric.IText).fontWeight as string) || "normal",
        textAlign: (activeObject as fabric.IText).textAlign || "left",
      });
      setLastType(activeObject.type || null);

      // Sync gradient if exists
      const fill = activeObject.fill;
      if (fill && typeof fill === 'object' && 'type' in fill && (fill.type === 'linear' || fill.type === 'radial')) {
        const grad = fill as any;
        setGradientState({
          type: grad.type as "linear" | "radial",
          angle: 0, // Angle needs complex math to extract from coords, default to 0 for now
          stops: grad.colorStops.map((s: any) => ({ offset: s.offset, color: s.color })),
          activeIndex: 0,
        });
      }
    };

    const scaleBake = () => {
      if (!activeObject || activeObject.type !== "rect") return;
      const rect = activeObject as fabric.Rect;
      const scaleX = rect.scaleX || 1;
      const scaleY = rect.scaleY || 1;
      
      if (scaleX === 1 && scaleY === 1) return;

      rect.set({
        width: rect.width * scaleX,
        height: rect.height * scaleY,
        scaleX: 1,
        scaleY: 1
      });
      rect.setCoords();
      updateState();
    };

    updateState();
    activeObject.on("modified", updateState);
    activeObject.on("scaling", scaleBake);
    activeObject.on("moving", updateState);
    activeObject.on("rotating", updateState);

    return () => {
      activeObject.off("modified", updateState);
      activeObject.off("scaling", scaleBake);
      activeObject.off("moving", updateState);
      activeObject.off("rotating", updateState);
    };
  }, [activeObject]);

  const handleChange = (key: string, value: any) => {
    if (!activeObject || !canvasRef.current) return;

    if (key === "opacity") {
      activeObject.set("opacity", Math.max(0, Math.min(100, value)) / 100);
    } else if (key.startsWith("shadow")) {
      // Fabric expects a Shadow object
      const currentShadow = (activeObject.shadow as fabric.Shadow) || new fabric.Shadow({
        color: props.shadowColor,
        blur: props.shadowBlur,
        offsetX: props.shadowOffsetX,
        offsetY: props.shadowOffsetY,
      });
      
      let newShadowOpts: any = { ...currentShadow };
      if (key === "shadowColor") newShadowOpts.color = value;
      if (key === "shadowBlur") newShadowOpts.blur = value;
      if (key === "shadowOffsetX") newShadowOpts.offsetX = value;
      if (key === "shadowOffsetY") newShadowOpts.offsetY = value;
      
      activeObject.set("shadow", new fabric.Shadow(newShadowOpts));
    } else if (key === "cornerRadius") {
      if (activeObject.type === 'rect') {
        const val = Math.max(0, value);
        activeObject.set({ rx: val, ry: val });
      }
    } else {
      activeObject.set(key, value);
    }

    canvasRef.current.requestRenderAll();
    setProps((p) => ({ ...p, [key]: value }));
  };

  const applyGradient = (state: typeof gradientState) => {
    if (!activeObject || !canvasRef.current || !showColorPicker) return;

    const { type, stops } = state;
    const isLinear = type === "linear";
    
    // Calculate coordinates based on object dimensions
    const width = activeObject.getScaledWidth();
    const height = activeObject.getScaledHeight();
    
    let coords: any = {};
    if (isLinear) {
      // Basic 0-360 angle to x1,y1,x2,y2
      const angleRad = (state.angle * Math.PI) / 180;
      coords = {
        x1: (width / 2) * (1 - Math.cos(angleRad)),
        y1: (height / 2) * (1 - Math.sin(angleRad)),
        x2: (width / 2) * (1 + Math.cos(angleRad)),
        y2: (height / 2) * (1 + Math.sin(angleRad)),
      };
    } else {
      coords = {
        r1: 0,
        r2: Math.max(width, height) / 2,
        x1: width / 2,
        y1: height / 2,
        x2: width / 2,
        y2: height / 2,
      };
    }

    const gradient = new fabric.Gradient({
      type,
      coords,
      colorStops: stops.map(s => ({ offset: s.offset, color: s.color })),
    });

    activeObject.set(showColorPicker.type as any, gradient);
    canvasRef.current.requestRenderAll();
  };

  const handleGeometryChange = (
    key: "left" | "top" | "width" | "height" | "angle",
    value: number
  ) => {
    if (!activeObject || !canvasRef.current) return;
    
    const safeValue = isNaN(value) ? 0 : value;

    if (key === "width") {
      activeObject.set({ scaleX: 1, width: Math.max(1, safeValue) });
    } else if (key === "height") {
      activeObject.set({ scaleY: 1, height: Math.max(1, safeValue) });
    } else {
      activeObject.set(key, safeValue);
    }
    
    activeObject.setCoords(); 
    canvasRef.current.requestRenderAll();
    
    if (key === "left") setProps(p => ({ ...p, x: safeValue }));
    else if (key === "top") setProps(p => ({ ...p, y: safeValue }));
    else if (key === "width") setProps(p => ({ ...p, w: safeValue }));
    else if (key === "height") setProps(p => ({ ...p, h: safeValue }));
    else if (key === "angle") setProps(p => ({ ...p, rotation: safeValue }));
  };

  const handleAlign = (type: "left" | "center" | "right" | "top" | "middle" | "bottom" | "distH" | "distV") => {
    if (!activeObject || !canvasRef.current) return;
    const canvas = canvasRef.current;

    // Handle ActiveSelection (Multiple objects)
    if (activeObject.type === 'activeSelection') {
      const selection = activeObject as fabric.ActiveSelection;
      const objects = selection.getObjects();
      
      if (type === 'distH' || type === 'distV') {
        if (objects.length < 3) return; // Need at least 3 for distribution
        
        if (type === 'distH') {
          // Sort objects by left position relative to selection center
          const sorted = [...objects].sort((a, b) => a.left - b.left);
          const totalWidth = sorted.reduce((sum, obj) => sum + obj.getScaledWidth(), 0);
          const totalGap = selection.width - totalWidth;
          const gap = totalGap / (objects.length - 1);
          
          let currentLeft = -selection.width / 2;
          sorted.forEach(obj => {
            obj.set({ left: currentLeft, originX: 'left' });
            currentLeft += obj.getScaledWidth() + gap;
          });
        } else {
          const sorted = [...objects].sort((a, b) => a.top - b.top);
          const totalHeight = sorted.reduce((sum, obj) => sum + obj.getScaledHeight(), 0);
          const totalGap = selection.height - totalHeight;
          const gap = totalGap / (objects.length - 1);
          
          let currentTop = -selection.height / 2;
          sorted.forEach(obj => {
            obj.set({ top: currentTop, originY: 'top' });
            currentTop += obj.getScaledHeight() + gap;
          });
        }
      } else {
        // Multi-align relative to selection bounds
        objects.forEach(obj => {
          const objW = obj.getScaledWidth();
          const objH = obj.getScaledHeight();
          
          switch (type) {
            case "left": obj.set({ left: -selection.width / 2, originX: 'left' }); break;
            case "center": obj.set({ left: 0, originX: 'center' }); break;
            case "right": obj.set({ left: selection.width / 2, originX: 'right' }); break;
            case "top": obj.set({ top: -selection.height / 2, originY: 'top' }); break;
            case "middle": obj.set({ top: 0, originY: 'center' }); break;
            case "bottom": obj.set({ top: selection.height / 2, originY: 'bottom' }); break;
          }
        });
      }
      
      canvas.requestRenderAll();
      return;
    }

    // Single Object — Align to Artboard
    let targetArea = null;
    const center = activeObject.getCenterPoint();
    
    for (const ab of artboards) {
      const bg = ab.background;
      const l = bg.left ?? 0;
      const t = bg.top ?? 0;
      const r = l + ((bg.width ?? 0) * (bg.scaleX ?? 1));
      const b = t + ((bg.height ?? 0) * (bg.scaleY ?? 1));

      if (center.x >= l && center.x <= r && center.y >= t && center.y <= b) {
        targetArea = { left: l, top: t, width: r - l, height: b - t };
        break;
      }
    }

    if (!targetArea) {
      const vpt = canvas.viewportTransform;
      if (!vpt) return;
      targetArea = {
        left: -vpt[4] / vpt[0],
        top: -vpt[5] / vpt[3],
        width: canvas.width / vpt[0],
        height: canvas.height / vpt[3],
      };
    }

    const objWidth = activeObject.getScaledWidth();
    const objHeight = activeObject.getScaledHeight();
    const bounds = activeObject.getBoundingRect();
    let newLeft = bounds.left;
    let newTop = bounds.top;

    switch (type) {
      case "left": newLeft = targetArea.left; break;
      case "center": newLeft = targetArea.left + targetArea.width / 2 - objWidth / 2; break;
      case "right": newLeft = targetArea.left + targetArea.width - objWidth; break;
      case "top": newTop = targetArea.top; break;
      case "middle": newTop = targetArea.top + targetArea.height / 2 - objHeight / 2; break;
      case "bottom": newTop = targetArea.top + targetArea.height - objHeight; break;
    }

    activeObject.setPositionByOrigin(new fabric.Point(newLeft + objWidth/2, newTop + objHeight/2), 'center', 'center');
    activeObject.setCoords();
    canvas.requestRenderAll();
    
    setProps(p => ({
      ...p,
      x: Math.round(activeObject.left || 0),
      y: Math.round(activeObject.top || 0),
    }));
  };

  const isText =
    activeObject?.type === "i-text" || activeObject?.type === "text";
  const disabled = !activeObject;

  return (
    <>
    <div
      className={`absolute right-3 top-3 bottom-3 z-20 flex w-[340px] flex-col rounded-xl border border-white/[0.04] bg-[#111111]/95 text-[#ececec] font-[family-name:var(--font-space-grotesk)] shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-2xl transition-opacity duration-300 opacity-100`}
    >
      {/* Tabbed Header */}
      <div className="flex h-12 shrink-0 items-center border-b border-white/[0.06] px-1">
        <button
          onClick={() => setActiveTab("design")}
          className={`flex-1 flex items-center justify-center h-full text-xs font-semibold tracking-wide transition-colors ${
            activeTab === "design"
              ? "text-white border-b-2 border-primary"
              : "text-muted-foreground hover:text-white"
          }`}
        >
          Design
        </button>
        <button
          onClick={() => setActiveTab("layers")}
          className={`flex-1 flex items-center justify-center h-full text-xs font-semibold tracking-wide transition-colors ${
            activeTab === "layers"
              ? "text-white border-b-2 border-primary"
              : "text-muted-foreground hover:text-white"
          }`}
        >
          Layers
        </button>
        <button
          onClick={() => setActiveTab("assets")}
          className={`flex-1 flex items-center justify-center h-full text-xs font-semibold tracking-wide transition-colors ${
            activeTab === "assets"
              ? "text-white border-b-2 border-primary"
              : "text-muted-foreground hover:text-white"
          }`}
        >
          Assets
        </button>
      </div>

      {activeTab === "layers" ? (
        <LayersPanel />
      ) : activeTab === "assets" ? (
        <AssetsPanel />
      ) : (
      <div className={`flex-1 flex flex-col p-5 space-y-7 overflow-y-auto [&::-webkit-scrollbar]:hidden`}>
        {/* --- MOCKUP CONTENT (NEW) --- */}
        {(activeObject && ((activeObject as any).role === "mockup-screen" || (activeObject as any).role === "mockup-group")) && (
          <>
            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold tracking-wide text-white">
                Mockup Content
              </span>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => mockupFileInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <ImageIcon className="h-4 w-4" />
                  Replace Screenshot
                </button>
                <p className="text-[10px] text-muted-foreground text-center">
                  Upload an image to fill the device screen area.
                </p>
              </div>
              <input
                type="file"
                ref={mockupFileInputRef}
                className="hidden"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = URL.createObjectURL(file);
                    replaceMockupContent(url);
                  }
                }}
              />
            </div>
            <div className="h-px bg-white/[0.06]" />
          </>
        )}

        {/* --- POSITION --- */}
        <div className="flex flex-col gap-3">
          <span className="text-xs font-semibold tracking-wide text-white">
            Position
          </span>
          <div className="flex justify-between rounded-lg bg-white/[0.04] p-1">
            {[
              { icon: AlignLeft, type: "left" },
              { icon: AlignCenter, type: "center" },
              { icon: AlignRight, type: "right" },
              { icon: "divider", type: "" },
              { icon: AlignVerticalJustifyStart, type: "top" },
              { icon: AlignVerticalJustifyCenter, type: "middle" },
              { icon: AlignVerticalJustifyEnd, type: "bottom" },
              { icon: "divider", type: "" },
              { icon: AlignHorizontalDistributeCenter, type: "distH" },
              { icon: AlignVerticalDistributeCenter, type: "distV" },
            ].map((item, i) => {
              if (item.icon === "divider") {
                return <div key={i} className="mx-1 my-1.5 w-px bg-white/[0.06]" />;
              }
              const IconComp = item.icon as React.ElementType;
              const isDistBtn = item.type === 'distH' || item.type === 'distV';
              const isSelection = activeObject?.type === 'activeSelection';
              const distDisabled = isDistBtn && !isSelection;

              return (
                <button
                  key={i}
                  disabled={disabled || distDisabled}
                  onClick={() => handleAlign(item.type as any)}
                  className="flex h-7 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-white disabled:opacity-20"
                >
                  <IconComp className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>

          <div className="flex gap-2">
            <NumberInput
              label="X"
              value={props.x}
              onChange={(v) => handleGeometryChange("left", v)}
              disabled={disabled}
            />
            <NumberInput
              label="Y"
              value={props.y}
              onChange={(v) => handleGeometryChange("top", v)}
              disabled={disabled}
            />
            <NumberInput
              label="°"
              value={props.rotation}
              onChange={(v) => handleGeometryChange("angle", v)}
              disabled={disabled}
            />
          </div>
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* --- LAYOUT --- */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-white">
              Layout
            </span>
            <Maximize className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <div className="flex gap-2">
            <NumberInput
              label="W"
              value={props.w}
              onChange={(v) => handleGeometryChange("width", v)}
              disabled={disabled}
            />
            <NumberInput
              label="H"
              value={props.h}
              onChange={(v) => handleGeometryChange("height", v)}
              disabled={disabled}
            />
          </div>
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* --- TEXT SPECIFIC --- */}
        {(!disabled || lastType === 'i-text' || lastType === 'text') && (
          <>
            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold tracking-wide text-white">
                Text
              </span>
              <div className="flex flex-col gap-2">
                <div className="flex h-9 items-center rounded-lg border border-transparent bg-white/[0.04] px-1 transition-colors focus-within:border-white/[0.1] hover:bg-white/[0.06]">
                  <select
                    value={props.fontFamily}
                    onChange={(e) => handleChange("fontFamily", e.target.value)}
                    className="w-full appearance-none bg-transparent px-2 text-xs text-foreground outline-none cursor-pointer font-medium"
                  >
                    <option value="Space Grotesk, sans-serif">Space Grotesk</option>
                    <option value="Inter, sans-serif">Inter</option>
                    <option value="Arial, sans-serif">Arial</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  <div className="flex h-9 flex-1 items-center rounded-lg border border-transparent bg-white/[0.04] px-1 transition-colors focus-within:border-white/[0.1] hover:bg-white/[0.06]">
                    <select
                      value={props.fontWeight}
                      onChange={(e) => handleChange("fontWeight", e.target.value)}
                      className="w-full appearance-none bg-transparent px-2 text-xs text-foreground outline-none cursor-pointer"
                    >
                      <option value="normal">Regular</option>
                      <option value="bold">Bold</option>
                      <option value="900">Black</option>
                    </select>
                  </div>

                  <div className="w-24">
                    <NumberInput
                      label=""
                      value={props.fontSize}
                      onChange={(v) => handleChange("fontSize", v)}
                      disabled={disabled}
                    />
                  </div>
                </div>

                <div className="flex rounded-lg bg-white/[0.04] p-1 mt-1">
                  {["left", "center", "right", "justify"].map((align) => (
                    <button
                      key={align}
                      onClick={() => handleChange("textAlign", align)}
                      className={`flex h-7 flex-1 items-center justify-center rounded-md transition-colors ${
                        props.textAlign === align
                          ? "bg-white/[0.08] text-white shadow-sm"
                          : "text-muted-foreground hover:bg-white/[0.06] hover:text-white"
                      }`}
                      title={`Align ${align}`}
                    >
                      <span className="text-[10px] uppercase font-bold tracking-tighter">
                        {align[0]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="h-px bg-white/[0.06]" />
          </>
        )}

        {/* --- OPACITY (Renamed from Appearance) --- */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-white">
              Opacity
            </span>
            <div className="flex gap-2.5 text-muted-foreground">
              <Eye className="h-3.5 w-3.5" />
              <Droplet className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="flex">
            <SliderInput
              value={props.opacity}
              onChange={(v) => handleChange("opacity", v)}
              disabled={disabled}
            />
          </div>
        </div>

        {(!disabled || lastType === 'rect') && (
          <>
            <div className="h-px bg-white/[0.06]" />
            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold tracking-wide text-white">
                Corner Radius
              </span>
              <div className="flex">
                <SliderInput
                  value={props.cornerRadius}
                  onChange={(v) => handleChange("cornerRadius", v)}
                  disabled={disabled}
                  max={200}
                  suffix="px"
                />
              </div>
            </div>
          </>
        )}

        <div className="h-px bg-white/[0.06]" />

        {/* --- FILL --- */}
        <div className="flex flex-col gap-3 relative">
          <span className="text-xs font-semibold tracking-wide text-white">
            Fill
          </span>
          <div className="flex items-center gap-3">
            <div
              className={`h-7 w-7 shrink-0 rounded-md border border-white/[0.1] shadow-inner cursor-pointer transition-transform hover:scale-105 ${
                disabled ? "opacity-20 cursor-default hover:scale-100" : ""
              }`}
              style={{ 
                background: !disabled && props.fill && typeof props.fill === 'object' 
                  ? `linear-gradient(90deg, ${(props.fill as any).colorStops.map((s: any) => `${s.color} ${s.offset * 100}%`).join(', ')})`
                  : (disabled ? "transparent" : props.fill) 
              }}
              onClick={(e) => {
                if (disabled) return;
                if (!showColorPicker) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const isBottomHalf = rect.top > window.innerHeight / 2;
                  const safetyTop = Math.max(80, rect.top);
                  const fill = activeObject.fill;
                  const isGrad = fill && typeof fill === 'object' && 'type' in fill;

                  setShowColorPicker({ 
                    type: "fill",
                    mode: isGrad ? "gradient" : "solid",
                    ...(isBottomHalf 
                        ? { bottom: Math.max(12, window.innerHeight - rect.bottom) } 
                        : { top: safetyTop }),
                    right: window.innerWidth - rect.left + 12 
                  });
                } else {
                  setShowColorPicker(false);
                }
              }}
            />
            <div className="flex h-9 flex-1 items-center rounded-lg border border-transparent bg-white/[0.04] px-3 transition-colors focus-within:border-white/[0.1] hover:bg-white/[0.06]">
              <input
                disabled={disabled}
                type="text"
                value={disabled ? "" : (typeof props.fill === 'string' ? props.fill.toUpperCase() : "GRADIENT")}
                onChange={(e) => {
                  if (typeof props.fill === 'string') handleChange("fill", e.target.value);
                }}
                className="w-full bg-transparent text-xs tracking-wider text-foreground outline-none disabled:opacity-50"
              />
            </div>
            <span className="text-xs text-muted-foreground">100%</span>
          </div>
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* --- ADVANCED (Stroke & Effects) --- */}
        <div className="flex flex-col gap-4">
          <button 
            onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
            className="flex items-center justify-between group transition-colors hover:text-white"
          >
            <span className="text-xs font-semibold tracking-wide text-white group-hover:text-white transition-colors">
              Advanced
            </span>
            {isAdvancedOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          {isAdvancedOpen && (
            <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-top-1 duration-200">
              {/* --- STROKE --- */}
              <div className="flex flex-col gap-3 relative">
                <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                  Stroke
                </span>
                <div className="flex items-center gap-3">
                  <div
                    className={`h-7 w-7 shrink-0 rounded-md border border-white/[0.1] shadow-inner cursor-pointer transition-transform hover:scale-105 overflow-hidden relative ${
                      disabled ? "opacity-20 cursor-default hover:scale-100" : ""
                    }`}
                    style={{ backgroundColor: disabled ? "transparent" : (props.stroke || "transparent") }}
                    onClick={(e) => {
                      if (disabled) return;
                      const rect = e.currentTarget.getBoundingClientRect();
                      const isBottomHalf = rect.top > window.innerHeight / 2;
                      const safetyTop = Math.max(80, rect.top);
                      const stroke = activeObject.stroke;
                      const isGrad = stroke && typeof stroke === 'object' && 'type' in stroke;

                      setShowColorPicker({ 
                        type: "stroke",
                        mode: isGrad ? "gradient" : "solid",
                        ...(isBottomHalf 
                            ? { bottom: Math.max(12, window.innerHeight - rect.bottom) } 
                            : { top: safetyTop }),
                        right: window.innerWidth - rect.left + 12 
                      });
                    }}
                  >
                    {!props.stroke && (
                      <div className="absolute inset-0 m-auto h-[1px] w-[140%] -rotate-45 bg-white/20" />
                    )}
                  </div>
                  <div className="flex h-9 flex-1 items-center rounded-lg border border-transparent bg-white/[0.04] px-3 transition-colors focus-within:border-white/[0.1] hover:bg-white/[0.06]">
                    <input
                      disabled={disabled}
                      type="text"
                      placeholder="None"
                      value={disabled ? "" : props.stroke?.toUpperCase() || ""}
                      onChange={(e) => handleChange("stroke", e.target.value)}
                      className="w-full bg-transparent text-xs tracking-wider text-foreground outline-none disabled:opacity-50"
                    />
                  </div>
                </div>
                <div className="flex gap-2 items-center mt-1">
                  <div className="w-8 shrink-0 flex items-center justify-center rounded-lg border border-transparent bg-white/[0.04] h-7">
                    <span className="text-[10px] uppercase text-muted-foreground w-full text-center">W</span>
                  </div>
                  <SliderInput
                    value={props.strokeWidth}
                    onChange={(v) => handleChange("strokeWidth", v)}
                    disabled={disabled || !props.stroke}
                    max={50}
                    suffix="px"
                  />
                </div>
              </div>

              {/* --- EFFECTS --- */}
              <div className="flex flex-col gap-3 relative">
                <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                  Effects
                </span>
                <div className="flex items-center gap-3">
                  <div
                    className={`h-7 w-7 shrink-0 rounded-md border border-white/[0.1] shadow-inner cursor-pointer transition-transform hover:scale-105 relative ${
                      disabled ? "opacity-20 cursor-default hover:scale-100" : ""
                    }`}
                    style={{ backgroundColor: disabled ? "transparent" : props.shadowColor }}
                    onClick={(e) => {
                      if (disabled) return;
                      const rect = e.currentTarget.getBoundingClientRect();
                      const isBottomHalf = rect.top > window.innerHeight / 2;
                      const safetyTop = Math.max(80, rect.top);
                      setShowColorPicker({ 
                        type: "shadow", mode: "solid",
                        ...(isBottomHalf ? { bottom: Math.max(12, window.innerHeight - rect.bottom) } : { top: safetyTop }),
                        right: window.innerWidth - rect.left + 12 
                      });
                    }}
                  />
                  <div className="flex-1">
                    <span className="text-xs font-medium text-muted-foreground">Drop Shadow</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2 mt-1">
                  <div className="flex gap-2">
                    <NumberInput
                      label="X"
                      value={props.shadowOffsetX}
                      onChange={(v) => handleChange("shadowOffsetX", v)}
                      disabled={disabled}
                    />
                    <NumberInput
                      label="Y"
                      value={props.shadowOffsetY}
                      onChange={(v) => handleChange("shadowOffsetY", v)}
                      disabled={disabled}
                    />
                  </div>
                  <div className="flex gap-2 items-center">
                    <div className="w-8 shrink-0 flex items-center justify-center rounded-lg border border-transparent bg-white/[0.04] h-7">
                      <span className="text-[10px] uppercase text-muted-foreground w-full text-center">B</span>
                    </div>
                    <SliderInput
                      value={props.shadowBlur}
                      onChange={(v) => handleChange("shadowBlur", v)}
                      disabled={disabled}
                      max={100}
                      suffix="px"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* --- FRAME (Active Artboard) --- */}
        <div className="flex flex-col gap-4">
          <span className="text-xs font-semibold tracking-wide text-white">
            Frame
          </span>
          
           {!activeArtboard ? (
            <div className="flex items-center justify-center h-20 rounded-lg border border-dashed border-white/[0.06] bg-white/[0.02]">
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest">No Artboard Selected</span>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
               {/* Background Picker */}
               <div className="flex flex-col gap-3 relative">
                 <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                   Background
                 </span>
                 <div className="flex items-center gap-3">
                   <div
                     className="h-7 w-7 shrink-0 rounded-md border border-white/[0.1] shadow-inner cursor-pointer transition-transform hover:scale-105"
                     style={{ 
                       background: typeof activeArtboard.background.fill === 'object' 
                         ? `linear-gradient(90deg, ${(activeArtboard.background.fill as any).colorStops.map((s: any) => `${s.color} ${s.offset * 100}%`).join(', ')})`
                         : (activeArtboard.background.fill as string || "transparent")
                     }}
                     onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const isBottomHalf = rect.top > window.innerHeight / 2;
                        const safetyTop = Math.max(80, rect.top);
                        
                        const fill = activeArtboard.background.fill;
                        const isGrad = fill && typeof fill === 'object' && 'type' in fill;

                        setShowColorPicker({ 
                          type: "frame-bg",
                          mode: isGrad ? "gradient" : "solid",
                          ...(isBottomHalf 
                              ? { bottom: Math.max(12, window.innerHeight - rect.bottom) } 
                              : { top: safetyTop }),
                          right: window.innerWidth - rect.left + 12 
                        });
                     }}
                   />
                   <div className="flex h-9 flex-1 items-center rounded-lg border border-transparent bg-white/[0.04] px-3">
                     <span className="text-[10px] tracking-wider text-foreground uppercase opacity-50">
                       {typeof activeArtboard.background.fill === 'object' ? "Gradient" : (activeArtboard.background.fill as string || "#FFFFFF")}
                     </span>
                   </div>
                 </div>
               </div>

               {/* Presets / Dimension */}
               <div className="flex flex-col gap-3">
                 <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                   Dimensions
                 </span>
                 <div className="relative">
                   <button
                     onClick={(e) => {
                       const rect = e.currentTarget.getBoundingClientRect();
                       const isBottomHalf = rect.top > window.innerHeight / 2;
                       const safetyTop = Math.max(80, rect.top);
                       setShowPresetPicker({
                         ...(isBottomHalf 
                             ? { bottom: Math.max(12, window.innerHeight - rect.bottom) } 
                             : { top: safetyTop }),
                         right: window.innerWidth - rect.left + 12 
                       });
                     }}
                     className="flex h-9 w-full items-center justify-between rounded-lg border border-transparent bg-white/[0.04] px-3 transition-colors hover:bg-white/[0.06] group"
                   >
                     <span className="text-xs font-medium text-foreground group-hover:text-primary transition-colors">
                       {ARTBOARD_PRESETS.find(p => p.width === activeArtboard.width && p.height === activeArtboard.height)?.name || "Custom Frame"}
                     </span>
                     <ChevronDown className="h-3.5 w-3.5 text-muted-foreground group-hover:text-white transition-colors" />
                   </button>
                 </div>
                 <div className="flex gap-2">
                    <div className="flex-1 flex items-center justify-between rounded-lg bg-white/[0.04] px-3 h-9">
                      <span className="text-[10px] text-muted-foreground">W</span>
                      <span className="text-xs text-white">{activeArtboard.width}</span>
                    </div>
                    <div className="flex-1 flex items-center justify-between rounded-lg bg-white/[0.04] px-3 h-9">
                      <span className="text-[10px] text-muted-foreground">H</span>
                      <span className="text-xs text-white">{activeArtboard.height}</span>
                    </div>
                 </div>
               </div>
            </div>
          )}
        </div>

        {/* Placeholders to keep height consistent when disabled */}
        {disabled && !selectedArtboardId &&
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-8 rounded-lg bg-white/[0.02]" />
          ))}
      </div>
      )}
    </div>
    
    {showColorPicker && typeof document !== "undefined" && createPortal(
      <div
        ref={colorPickerRef}
        className="fixed z-[99999] overflow-hidden rounded-xl border border-white/[0.08] bg-[#1a1a1a] shadow-2xl animate-in fade-in zoom-in-95 duration-200"
        style={{ 
          width: "240px",
          ...(showColorPicker.top !== undefined ? { top: `${showColorPicker.top}px` } : {}),
          ...(showColorPicker.bottom !== undefined ? { bottom: `${showColorPicker.bottom}px` } : {}),
          right: `${showColorPicker.right}px`
        }}
      >
        {/* Solid / Gradient Switcher */}
        <div className="flex h-10 shrink-0 border-b border-white/[0.06] p-1">
          <button
            onClick={() => setShowColorPicker({ ...showColorPicker, mode: "solid" })}
            className={`flex-1 flex items-center justify-center rounded-md text-[10px] font-bold uppercase tracking-wider transition-colors ${
              showColorPicker.mode === "solid" ? "bg-white/[0.08] text-white" : "text-muted-foreground hover:text-white"
            }`}
          >
            Solid
          </button>
          <button
            disabled={(showColorPicker.type as string) === 'shadow' || (showColorPicker.type as string) === 'frame-bg'}
            onClick={() => {
              setShowColorPicker({ ...showColorPicker, mode: "gradient" });
              if ((showColorPicker.type as string) === 'frame-bg') {
                // Handle artboard gradient specifically if needed, 
                // for now apply to active gradient state
                applyGradient(gradientState);
              } else {
                 applyGradient(gradientState);
              }
            }}
            className={`flex-1 flex items-center justify-center rounded-md text-[10px] font-bold uppercase tracking-wider transition-colors disabled:opacity-20 ${
              showColorPicker.mode === "gradient" ? "bg-white/[0.08] text-white" : "text-muted-foreground hover:text-white"
            }`}
          >
            Gradient
          </button>
        </div>

        {showColorPicker.mode === "gradient" && (
          <GradientPicker
            state={gradientState}
            onChange={(newState) => {
              setGradientState(newState);
              applyGradient(newState);
            }}
          />
        )}

        {/* React Colorful Hex Picker */}
        <div className="p-3 pb-0 custom-color-picker [&_.react-colorful__pointer]:w-4 [&_.react-colorful__pointer]:h-4 [&_.react-colorful]:w-full">
          <HexColorPicker
            color={
              showColorPicker.mode === "gradient" 
                ? gradientState.stops[gradientState.activeIndex].color
                : showColorPicker.type === "fill" ? props.fill : showColorPicker.type === "stroke" ? props.stroke : props.shadowColor
            }
            onChange={(color) => {
              if (showColorPicker.mode === "gradient") {
                const newStops = [...gradientState.stops];
                newStops[gradientState.activeIndex] = { ...newStops[gradientState.activeIndex], color };
                const newState = { ...gradientState, stops: newStops };
                setGradientState(newState);
                applyGradient(newState);
              } else if ((showColorPicker.type as string) === 'frame-bg') {
                if (activeArtboard) {
                  updateArtboard(activeArtboard.id, { fill: color });
                }
              } else {
                handleChange(showColorPicker.type as any, color);
              }
            }}
            style={{ width: "100%", height: "140px" }}
          />
        </div>

        {/* Swatches Grid */}
        <div className="p-4 pt-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase text-muted-foreground">
              Swatches
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {SWATCHES.map((swatch, idx) => (
              <button
                key={idx}
                onClick={() => {
                  if (showColorPicker.mode === "gradient") {
                    const newStops = [...gradientState.stops];
                    newStops[gradientState.activeIndex] = { ...newStops[gradientState.activeIndex], color: swatch };
                    const newState = { ...gradientState, stops: newStops };
                    setGradientState(newState);
                    applyGradient(newState);
                  } else if ((showColorPicker.type as string) === 'frame-bg') {
                    if (activeArtboard) {
                      updateArtboard(activeArtboard.id, { fill: swatch });
                    }
                  } else {
                    handleChange(showColorPicker.type as any, swatch);
                  }
                }}
                className="h-5 w-5 rounded-sm border border-white/10 shadow-sm transition-transform hover:scale-110 focus:outline-none focus:ring-1 focus:ring-white/50"
                style={{ backgroundColor: swatch }}
                title={swatch}
              />
            ))}
          </div>
        </div>
      </div>,
      document.body
    )}
    {showPresetPicker && typeof document !== "undefined" && createPortal(
      <div
        ref={presetPickerRef}
        className="fixed z-[99999] overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d0d0d]/95 shadow-2xl backdrop-blur-3xl animate-in fade-in zoom-in-95 duration-200"
        style={{ 
          width: "220px", // Thinner as requested
          ...(showPresetPicker.top !== undefined ? { top: `${showPresetPicker.top}px` } : {}),
          ...(showPresetPicker.bottom !== undefined ? { bottom: `${showPresetPicker.bottom}px` } : {}),
          right: `${showPresetPicker.right}px`
        }}
      >
        <div className="flex items-center justify-between p-3 border-b border-white/[0.06]">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#ececec]">Presets</span>
          <button 
            onClick={() => setShowPresetPicker(false)}
            className="rounded-lg p-1 text-muted-foreground hover:bg-white/[0.08] hover:text-[#ececec]"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
        
        <div className="max-h-[300px] overflow-y-auto p-2 custom-scrollbar space-y-4">
          {(() => {
            const grouped = getPresetsByCategory();
            return PRESET_CATEGORIES.map((cat) => {
              const items = grouped[cat.id] || [];
              if (items.length === 0) return null;
              const Icon = cat.icon;

              return (
                <div key={cat.id} className="space-y-1">
                <div className="flex items-center gap-2 px-2 py-1">
                  <Icon className="h-3 w-3 text-primary" />
                  <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                    {cat.name}
                  </span>
                </div>
                <div className="flex flex-col">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        if (activeArtboard) {
                          updateArtboard(activeArtboard.id, { width: item.width, height: item.height });
                        }
                        setShowPresetPicker(false);
                      }}
                      className="flex flex-col items-start rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-white/[0.06] group"
                    >
                      <span className="text-[11px] font-medium text-[#ececec] group-hover:text-primary transition-colors">
                        {item.name}
                      </span>
                      <span className="text-[9px] text-muted-foreground">
                        {item.width} × {item.height} px
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            );
          });
        })()}
      </div>
        
        <style jsx>{`
          .custom-scrollbar::-webkit-scrollbar { width: 3px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.05);
            border-radius: 10px;
          }
        `}</style>
      </div>,
      document.body
    )}
    </>
  );
}
function AssetsPanel() {
  const { assets, uploadAssets, removeAsset, replaceMockupContent, addAssetToCanvas } = useWorkspace();
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex shrink-0 items-center justify-between p-4 pb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
          Library ({assets.length})
        </span>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.06] text-muted-foreground transition-all hover:bg-primary/20 hover:text-primary"
        >
          <Plus className="h-4 w-4" />
        </button>
        <input
          type="file"
          ref={fileInputRef}
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => uploadAssets(e.target.files)}
        />
      </div>

      <div className="flex-1 overflow-y-auto p-4 pt-2 [&::-webkit-scrollbar]:hidden">
        {assets.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center space-y-3 rounded-2xl border border-dashed border-white/[0.06] bg-white/[0.02] p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.04] text-muted-foreground">
              <ImageIcon className="h-6 w-6 opacity-40" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-foreground/80">
                No assets yet
              </p>
              <p className="text-[10px] leading-relaxed text-muted-foreground">
                Upload screenshots or brand images to use in your designs
              </p>
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="rounded-lg bg-white/[0.06] px-3 py-1.5 text-[10px] font-medium transition-colors hover:bg-white/[0.1] hover:text-foreground"
            >
              Upload Files
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {assets.map((asset) => (
              <div
                key={asset.id}
                className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.02] transition-all hover:border-primary/40"
              >
                <img
                  src={asset.url}
                  alt={asset.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                
                {/* Overlay Controls */}
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 opacity-0 backdrop-blur-[2px] transition-opacity group-hover:opacity-100">
                  <div className="flex gap-2">
                    <button
                      title="Add to Canvas"
                      onClick={() => addAssetToCanvas(asset.url)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-primary transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                    <button
                      title="Replace in Mockup"
                      onClick={() => replaceMockupContent(asset.url)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-primary transition-colors"
                    >
                      <Maximize className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Delete Button (Corner) */}
                <button
                  onClick={() => removeAsset(asset.id)}
                  className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-md bg-black/40 text-muted-foreground opacity-0 transition-opacity hover:bg-red-500 hover:text-white group-hover:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
