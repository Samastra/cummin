"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useWorkspace } from "./WorkspaceProvider";
import * as fabric from "fabric";
import {
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Type,
  Square,
  Circle,
  Image as ImageIcon,
  GripVertical,
} from "lucide-react";

interface LayerItem {
  id: number;
  obj: fabric.Object;
  name: string;
  type: string;
  visible: boolean;
  locked: boolean;
}

export default function LayersPanel() {
  const { canvasRef, activeObject } = useWorkspace();
  const [layers, setLayers] = useState<LayerItem[]>([]);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  // Refresh layers from canvas
  const refreshLayers = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const objects = canvas.getObjects();
    const items: LayerItem[] = [];

    for (let i = objects.length - 1; i >= 0; i--) {
      const obj = objects[i];
      // Skip non-interactive objects (artboard backgrounds, labels, dimTexts)
      if (!obj.selectable && !obj.evented) continue;

      let name = "Object";
      let type = "object";

      if (obj.type === "i-text" || obj.type === "text") {
        name = (obj as fabric.IText).text?.slice(0, 20) || "Text";
        type = "text";
      } else if (obj.type === "rect") {
        name = "Rectangle";
        type = "rect";
      } else if (obj.type === "circle") {
        name = "Circle";
        type = "circle";
      } else if (obj.type === "image") {
        name = "Image";
        type = "image";
      }

      items.push({
        id: i,
        obj,
        name,
        type,
        visible: obj.visible !== false,
        locked: !obj.selectable,
      });
    }

    setLayers(items);
  }, [canvasRef]);

  // Keep layers in sync
  useEffect(() => {
    refreshLayers();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handler = () => refreshLayers();
    canvas.on("object:added", handler);
    canvas.on("object:removed", handler);
    canvas.on("object:modified", handler);
    canvas.on("selection:created", handler);
    canvas.on("selection:updated", handler);
    canvas.on("selection:cleared", handler);

    return () => {
      canvas.off("object:added", handler);
      canvas.off("object:removed", handler);
      canvas.off("object:modified", handler);
      canvas.off("selection:created", handler);
      canvas.off("selection:updated", handler);
      canvas.off("selection:cleared", handler);
    };
  }, [canvasRef, refreshLayers]);

  const selectLayer = (obj: fabric.Object) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setActiveObject(obj);
    canvas.requestRenderAll();
  };

  const toggleVisibility = (obj: fabric.Object) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    obj.set("visible", !obj.visible);
    canvas.requestRenderAll();
    refreshLayers();
  };

  const toggleLock = (obj: fabric.Object) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const locked = obj.selectable;
    obj.set({
      selectable: !locked,
      evented: !locked,
    });
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    refreshLayers();
  };

  const deleteLayer = (obj: fabric.Object) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.remove(obj);
    canvas.requestRenderAll();
    refreshLayers();
  };

  // Drag and drop reorder
  const handleDragStart = (idx: number) => {
    setDragIdx(idx);
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    setDragOverIdx(idx);
  };

  const handleDrop = (idx: number) => {
    if (dragIdx === null || dragIdx === idx) {
      setDragIdx(null);
      setDragOverIdx(null);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const fromLayer = layers[dragIdx];
    const toLayer = layers[idx];

    // In Fabric v7, moveTo is on the object itself
    const fromObj = fromLayer.obj;
    const toZIndex = toLayer.id;
    
    // Use Fabric's insertAt to reorder
    canvas.remove(fromObj);
    canvas.insertAt(toZIndex, fromObj);
    canvas.requestRenderAll();

    setDragIdx(null);
    setDragOverIdx(null);
    refreshLayers();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "text":
        return <Type className="h-3.5 w-3.5" />;
      case "rect":
        return <Square className="h-3.5 w-3.5" />;
      case "circle":
        return <Circle className="h-3.5 w-3.5" />;
      case "image":
        return <ImageIcon className="h-3.5 w-3.5" />;
      default:
        return <Square className="h-3.5 w-3.5" />;
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto [&::-webkit-scrollbar]:hidden">
      {layers.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-8">
          <span className="text-xs text-muted-foreground text-center">
            No elements on canvas.
            <br />
            Add shapes, text, or images to see layers.
          </span>
        </div>
      ) : (
        <div className="flex flex-col gap-0.5 p-2">
          {layers.map((layer, idx) => {
            const isActive = activeObject === layer.obj;
            const isDragOver = dragOverIdx === idx;

            return (
              <div
                key={layer.id}
                draggable
                onDragStart={() => handleDragStart(idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDrop={() => handleDrop(idx)}
                onDragEnd={() => {
                  setDragIdx(null);
                  setDragOverIdx(null);
                }}
                onClick={() => selectLayer(layer.obj)}
                className={`group flex items-center gap-2 rounded-lg py-1.5 pr-2 pl-1 cursor-pointer transition-all text-xs select-none border border-transparent ${
                  isActive
                    ? "bg-white/[0.04] text-white"
                    : "text-muted-foreground hover:bg-white/[0.02] hover:text-white"
                } ${isDragOver ? "border-t-primary" : ""} ${
                  !layer.visible ? "opacity-40" : ""
                }`}
              >
                {/* Active Indicator + Drag handle space */}
                <div className="w-4 flex justify-center items-center shrink-0">
                  {isActive ? (
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                  ) : (
                    <GripVertical className="h-3 w-3 opacity-0 group-hover:opacity-40 cursor-grab" />
                  )}
                </div>

                {/* Type icon */}
                <span className="shrink-0 text-muted-foreground">
                  {getIcon(layer.type)}
                </span>

                {/* Name */}
                <span className="flex-1 truncate text-[11px] font-medium">
                  {layer.name}
                </span>

                {/* Actions (Always visible) */}
                <div className="flex gap-0.5 shrink-0 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleVisibility(layer.obj);
                    }}
                    className="p-1 rounded hover:bg-white/[0.08] text-muted-foreground hover:text-white"
                    title={layer.visible ? "Hide" : "Show"}
                  >
                    {layer.visible ? (
                      <Eye className="h-3 w-3" />
                    ) : (
                      <EyeOff className="h-3 w-3" />
                    )}
                  </button>
                  
                  {isActive && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLock(layer.obj);
                      }}
                      className="p-1 rounded hover:bg-white/[0.08] text-muted-foreground hover:text-white"
                      title={layer.locked ? "Unlock" : "Lock"}
                    >
                      {layer.locked ? (
                        <Lock className="h-3 w-3" />
                      ) : (
                        <Unlock className="h-3 w-3" />
                      )}
                    </button>
                  )}
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteLayer(layer.obj);
                    }}
                    className="p-1 rounded hover:bg-red-500/20 text-muted-foreground hover:text-red-400"
                    title="Delete"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
