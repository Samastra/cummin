"use client";

import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { useWorkspace } from "./WorkspaceProvider";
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
  Eye,
  Droplet,
  Maximize,
  ChevronUp,
  ChevronDown,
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

export default function PropertiesPanel() {
  const { activeObject, canvasRef, artboards } = useWorkspace();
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
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    fontFamily: "Space Grotesk, sans-serif",
    fontSize: 16,
    fontWeight: "normal",
    textAlign: "left",
  });

  const [showColorPicker, setShowColorPicker] = useState<{type: "fill"|"stroke"|"shadow", top?: number, bottom?: number, right: number} | false>(false);
  const colorPickerRef = useRef<HTMLDivElement>(null);

  // Close color picker when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (colorPickerRef.current && !colorPickerRef.current.contains(event.target as Node)) {
        setShowColorPicker(false);
      }
    }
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
        fontFamily:
          (activeObject as fabric.IText).fontFamily ||
          "Space Grotesk, sans-serif",
        fontSize: Math.round((activeObject as fabric.IText).fontSize || 16),
        fontWeight:
          ((activeObject as fabric.IText).fontWeight as string) || "normal",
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
    } else {
      activeObject.set(key, value);
    }

    canvasRef.current.requestRenderAll();
    setProps((p) => ({ ...p, [key]: value }));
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

  const handleAlign = (type: "left" | "center" | "right" | "top" | "middle" | "bottom") => {
    if (!activeObject || !canvasRef.current) return;

    // Find parent artboard
    let targetArtboard = null;
    const center = activeObject.getCenterPoint();
    
    for (const ab of artboards) {
      const bg = ab.background;
      const l = bg.left ?? 0;
      const t = bg.top ?? 0;
      const r = l + ((bg.width ?? 0) * (bg.scaleX ?? 1));
      const b = t + ((bg.height ?? 0) * (bg.scaleY ?? 1));

      if (center.x >= l && center.x <= r && center.y >= t && center.y <= b) {
        targetArtboard = { left: l, top: t, width: r - l, height: b - t };
        break;
      }
    }

    // Fallback to viewing area if no artboard
    if (!targetArtboard) {
      const vpt = canvasRef.current.viewportTransform;
      if (!vpt) return;
      targetArtboard = {
        left: -vpt[4] / vpt[0],
        top: -vpt[5] / vpt[3],
        width: canvasRef.current.width! / vpt[0],
        height: canvasRef.current.height! / vpt[3],
      };
    }

    const objWidth = activeObject.getScaledWidth();
    const objHeight = activeObject.getScaledHeight();
    const bounds = activeObject.getBoundingRect();

    // Fabric objects have their own origin. It's easiest to calculate the target bounding box left/top
    // and then use setPositionByOrigin to place it.
    let newLeft = bounds.left;
    let newTop = bounds.top;

    switch (type) {
      case "left":
        newLeft = targetArtboard.left;
        break;
      case "center":
        newLeft = targetArtboard.left + targetArtboard.width / 2 - objWidth / 2;
        break;
      case "right":
        newLeft = targetArtboard.left + targetArtboard.width - objWidth;
        break;
      case "top":
        newTop = targetArtboard.top;
        break;
      case "middle":
        newTop = targetArtboard.top + targetArtboard.height / 2 - objHeight / 2;
        break;
      case "bottom":
        newTop = targetArtboard.top + targetArtboard.height - objHeight;
        break;
    }

    // Set position safely accounts for the object's originX/originY
    activeObject.setPositionByOrigin(new fabric.Point(newLeft + objWidth/2, newTop + objHeight/2), 'center', 'center');
    activeObject.setCoords();
    canvasRef.current.requestRenderAll();
    
    // Update local state
    setProps(p => ({
      ...p,
      x: Math.round(activeObject.left || 0),
      y: Math.round(activeObject.top || 0),
    }));
  };

  const isText =
    activeObject?.type === "i-text" || activeObject?.type === "text";
  const disabled = !activeObject;

  const [activeTab, setActiveTab] = useState<"design" | "layers">("design");

  return (
    <>
    <div
      className={`absolute right-6 top-20 bottom-6 z-20 flex w-[300px] flex-col rounded-xl border border-white/[0.04] bg-[#111111]/95 text-[#ececec] font-[family-name:var(--font-space-grotesk)] shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-2xl transition-opacity duration-300 ${
        disabled && activeTab === 'design' ? "opacity-50" : "opacity-100"
      }`}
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
      </div>

      {activeTab === "layers" ? (
        <LayersPanel />
      ) : (
      <div className={`flex-1 flex flex-col p-5 space-y-7 overflow-y-auto [&::-webkit-scrollbar]:hidden ${disabled ? "pointer-events-none" : ""}`}>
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
            ].map((item, i) => {
              if (item.icon === "divider") {
                return <div key={i} className="mx-1 my-1.5 w-px bg-white/[0.06]" />;
              }
              const IconComp = item.icon as React.ElementType;
              return (
                <button
                  key={i}
                  disabled={disabled}
                  onClick={() => handleAlign(item.type as any)}
                  className="flex h-7 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-white disabled:opacity-50"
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

        {/* --- APPEARANCE --- */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-white">
              Appearance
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
              style={{ backgroundColor: disabled ? "transparent" : props.fill }}
              onClick={(e) => {
                if (disabled) return;
                // Calculate position for the fixed popover
                if (!showColorPicker) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const isBottomHalf = rect.top > window.innerHeight / 2;
                  // Position relative to bottom if in lower half to prevent clipping
                  setShowColorPicker({ 
                    type: "fill",
                    ...(isBottomHalf ? { bottom: window.innerHeight - rect.bottom } : { top: rect.top }),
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
                value={disabled ? "" : props.fill.toUpperCase()}
                onChange={(e) => handleChange("fill", e.target.value)}
                className="w-full bg-transparent text-xs tracking-wider text-foreground outline-none disabled:opacity-50"
              />
            </div>
            <span className="text-xs text-muted-foreground">100%</span>
          </div>
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* --- STROKE --- */}
        <div className="flex flex-col gap-3 relative">
          <span className="text-xs font-semibold tracking-wide text-white">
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
                if (!showColorPicker || showColorPicker.type !== "stroke") {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const isBottomHalf = rect.top > window.innerHeight / 2;
                  setShowColorPicker({ 
                    type: "stroke",
                    ...(isBottomHalf ? { bottom: window.innerHeight - rect.bottom } : { top: rect.top }),
                    right: window.innerWidth - rect.left + 12 
                  });
                } else {
                  setShowColorPicker(false);
                }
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
                value={disabled ? "" : props.stroke.toUpperCase()}
                onChange={(e) => handleChange("stroke", e.target.value)}
                className="w-full bg-transparent text-xs tracking-wider text-foreground outline-none disabled:opacity-50"
              />
            </div>
          </div>
          <div className="flex gap-2 items-center mt-1">
            <div className="w-8 shrink-0 flex items-center justify-center rounded-lg border border-transparent bg-white/[0.04]">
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

        <div className="h-px bg-white/[0.06]" />

        {/* --- EFFECTS (Drop Shadow) --- */}
        <div className="flex flex-col gap-3 relative">
          <span className="text-xs font-semibold tracking-wide text-white">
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
                if (!showColorPicker || showColorPicker.type !== "shadow") {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const isBottomHalf = rect.top > window.innerHeight / 2;
                  setShowColorPicker({ 
                    type: "shadow",
                    ...(isBottomHalf ? { bottom: window.innerHeight - rect.bottom } : { top: rect.top }),
                    right: window.innerWidth - rect.left + 12 
                  });
                } else {
                  setShowColorPicker(false);
                }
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
              <div className="w-8 shrink-0 flex items-center justify-center rounded-lg border border-transparent bg-white/[0.04]">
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

        {/* --- TEXT SPECIFIC (If Text) --- */}
        {!disabled && isText && (
          <>
            <div className="h-px bg-white/[0.06]" />
            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold tracking-wide text-white">
                Text
              </span>
              <div className="flex flex-col gap-2">
                <div className="flex h-9 items-center rounded-lg border border-transparent bg-white/[0.04] px-1 transition-colors focus-within:border-white/[0.1] hover:bg-white/[0.06]">
                  <select
                    value={props.fontFamily}
                    onChange={(e) => handleChange("fontFamily", e.target.value)}
                    className="w-full appearance-none bg-transparent px-2 text-xs text-foreground outline-none cursor-pointer"
                  >
                    <option value="Space Grotesk, sans-serif">
                      Space Grotesk
                    </option>
                    <option value="Inter, sans-serif">Inter</option>
                    <option value="Arial, sans-serif">Arial</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  <div className="flex h-9 flex-1 items-center rounded-lg border border-transparent bg-white/[0.04] px-1 transition-colors focus-within:border-white/[0.1] hover:bg-white/[0.06]">
                    <select
                      value={props.fontWeight}
                      onChange={(e) =>
                        handleChange("fontWeight", e.target.value)
                      }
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
                      <span className="text-[10px] uppercase font-medium">
                        {align[0]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Placeholders to keep height consistent when disabled */}
        {disabled &&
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
          width: "220px",
          ...(showColorPicker.top !== undefined ? { top: `${showColorPicker.top}px` } : {}),
          ...(showColorPicker.bottom !== undefined ? { bottom: `${showColorPicker.bottom}px` } : {}),
          right: `${showColorPicker.right}px`
        }}
      >
        {/* React Colorful Hex Picker */}
        <div className="p-3 pb-0 custom-color-picker [&_.react-colorful__pointer]:w-4 [&_.react-colorful__pointer]:h-4 [&_.react-colorful]:w-full">
          <HexColorPicker
            color={showColorPicker.type === "fill" ? props.fill : showColorPicker.type === "stroke" ? props.stroke : props.shadowColor}
            onChange={(color) => handleChange(showColorPicker.type === "fill" ? "fill" : showColorPicker.type === "stroke" ? "stroke" : "shadowColor", color)}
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
                onClick={() => handleChange(showColorPicker.type === "fill" ? "fill" : showColorPicker.type === "stroke" ? "stroke" : "shadowColor", swatch)}
                className="h-5 w-5 rounded-sm border border-white/10 shadow-sm transition-transform hover:scale-110 focus:outline-none focus:ring-1 focus:ring-white/50"
                style={{ backgroundColor: swatch }}
                title={swatch}
              />
            ))}
            {/* Clear color button for stroke */}
            {showColorPicker.type === "stroke" && (
              <button
                onClick={() => handleChange("stroke", "")}
                className="h-5 w-5 rounded-sm border border-white/20 hover:border-white/50 transition-colors focus:outline-none relative flex items-center justify-center col-span-7 mt-1 text-[10px] text-muted-foreground hover:text-white"
              >
                Clear Stroke
              </button>
            )}
          </div>
        </div>
      </div>,
      document.body
    )}
    </>
  );
}
