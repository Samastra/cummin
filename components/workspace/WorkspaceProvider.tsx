"use client";

import React, {
  createContext,
  useContext,
  useRef,
  useState,
  useCallback,
  useEffect,
} from "react";
import * as fabric from "fabric";

interface Artboard {
  id: string;
  name: string;
  width: number;
  height: number;
  background: fabric.Rect;
  label: fabric.FabricText;
}

interface WorkspaceContextType {
  canvasRef: React.MutableRefObject<fabric.Canvas | null>;
  artboards: Artboard[];
  zoom: number;
  initCanvas: (el: HTMLCanvasElement) => fabric.Canvas;
  addArtboard: (name: string, width: number, height: number) => void;
  addArtboardAt: (name: string, width: number, height: number, left: number, top: number) => void;
  removeArtboard: () => void;
  removeArtboardById: (id: string) => void;
  addText: () => void;
  addRect: () => void;
  addCircle: () => void;
  addImage: (url: string) => void;
  exportArtboards: () => Promise<void>;
  activeObject: fabric.Object | null;
  setZoom: (zoom: number) => void;
  fitToScreen: () => void;
  undo: () => void;
  redo: () => void;
  selectedArtboardId: string | null;
  setSelectedArtboardId: (id: string | null) => void;
  disposeCanvas: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | null>(null);

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx)
    throw new Error("useWorkspace must be used within WorkspaceProvider");
  return ctx;
}

const CANVAS_BG = "#1a1a1a";
const ARTBOARD_GAP = 40;
const DISPLAY_SCALE = 0.25;

export function WorkspaceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const canvasRef = useRef<fabric.Canvas | null>(null);
  const artboardsRef = useRef<Artboard[]>([]);
  const [artboards, setArtboards] = useState<Artboard[]>([]);
  const [selectedArtboardId, setSelectedArtboardId] = useState<string | null>(null);
  const [zoom, setZoomState] = useState(1);
  const [activeObject, setActiveObject] = useState<fabric.Object | null>(null);
  const isPanning = useRef(false);
  const lastPanPoint = useRef<{ x: number; y: number } | null>(null);
  const spacePressed = useRef(false);
  const undoStack = useRef<string[]>([]);
  const redoStack = useRef<string[]>([]);
  const isHandlingUndoRedo = useRef(false);
  const cleanupFns = useRef<Array<() => void>>([]);

  // ---- Artboard Clipping Isolation Engine ----
  const enforceArtboardClipping = useCallback((obj: fabric.Object) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Never clip artboard-related technical objects (labels, backgrounds)
    if ((obj as any).artboardId && (obj as any).role) {
      return;
    }

    // Skip technical UI / non-design elements
    if (!obj.selectable && !obj.evented) return;

    if (artboardsRef.current.length === 0) {
      obj.set({ clipPath: undefined });
      return;
    }

    // Build an SVG path string that covers ALL artboard rects as a union
    let pathStr = "";
    for (const ab of artboardsRef.current) {
      const bg = ab.background;
      const l = bg.left ?? 0;
      const t = bg.top ?? 0;
      const w = (bg.width ?? 0) * (bg.scaleX ?? 1);
      const h = (bg.height ?? 0) * (bg.scaleY ?? 1);
      pathStr += `M ${l} ${t} L ${l + w} ${t} L ${l + w} ${t + h} L ${l} ${t + h} Z `;
    }

    const clipPath = new fabric.Path(pathStr, {
      absolutePositioned: true,
    });

    obj.set({
      clipPath,
      objectCaching: false,
      dirty: true,
    });
  }, []);

  const refreshAllClips = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.getObjects().forEach((obj) => enforceArtboardClipping(obj));
    canvas.requestRenderAll();
  }, [enforceArtboardClipping]);

  const saveState = useCallback(() => {
    if (isHandlingUndoRedo.current || !canvasRef.current) return;
    
    // We store a combined snapshot of canvas JSON + artboards metadata
    // Use toObject (which supports extra properties) and stringify manually
    const canvasData = (canvasRef.current as any).toObject(['artboardId', 'role']);
    
    const snapshot = JSON.stringify({
      canvas: canvasData,
      artboards: artboardsRef.current.map(ab => ({
        id: ab.id,
        name: ab.name,
        width: ab.width,
        height: ab.height,
      }))
    });

    if (undoStack.current.length > 50) undoStack.current.shift(); // Limit history
    undoStack.current.push(snapshot);
    redoStack.current = []; // Clear redo on new action
  }, []);

  const undo = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || undoStack.current.length === 0 || isHandlingUndoRedo.current) return;

    isHandlingUndoRedo.current = true;
    
    // Current state to redo stack
    const currentState = JSON.stringify({
      canvas: canvas.toJSON(),
      artboards: artboardsRef.current.map(ab => ({
        id: ab.id,
        name: ab.name,
        width: ab.width,
        height: ab.height
      }))
    });
    redoStack.current.push(currentState);

    const prevState = undoStack.current.pop()!;
    const { canvas: canvasData, artboards: abData } = JSON.parse(prevState);

    canvas.loadFromJSON(canvasData).then(() => {
      const objects = canvas.getObjects();
      
      // Re-map artboard refs by finding objects with the stored IDs/roles
      // Note: We need to ensure we tag them in addArtboard/addArtboardAt first.
      const restoredArtboards: Artboard[] = abData.map((d: any) => {
        return {
          ...d,
          background: objects.find(o => (o as any).artboardId === d.id && (o as any).role === 'background') as fabric.Rect,
          label: objects.find(o => (o as any).artboardId === d.id && (o as any).role === 'label') as fabric.FabricText,
        };
      });

      artboardsRef.current = restoredArtboards;
      setArtboards(restoredArtboards); 
      canvas.requestRenderAll();
      isHandlingUndoRedo.current = false;
    });
  }, []);

  const redo = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || redoStack.current.length === 0 || isHandlingUndoRedo.current) return;
    
    isHandlingUndoRedo.current = true;
    
    // Current state to undo stack
    const currentState = JSON.stringify({
      canvas: canvas.toJSON(),
      artboards: artboardsRef.current.map(ab => ({
        id: ab.id,
        name: ab.name,
        width: ab.width,
        height: ab.height
      }))
    });
    undoStack.current.push(currentState);

    const nextState = redoStack.current.pop()!;
    const { canvas: canvasData, artboards: abData } = JSON.parse(nextState);

    canvas.loadFromJSON(canvasData).then(() => {
      const objects = canvas.getObjects();
      const restoredArtboards: Artboard[] = abData.map((d: any) => {
        return {
          ...d,
          background: objects.find(o => (o as any).artboardId === d.id && (o as any).role === 'background') as fabric.Rect,
          label: objects.find(o => (o as any).artboardId === d.id && (o as any).role === 'label') as fabric.FabricText,
        };
      });

      artboardsRef.current = restoredArtboards;
      setArtboards(restoredArtboards);
      canvas.requestRenderAll();
      isHandlingUndoRedo.current = false;
    });
  }, []);

  const initCanvas = useCallback((el: HTMLCanvasElement) => {
    // Prevent double init
    if (canvasRef.current) {
      return canvasRef.current;
    }

    const parent = el.parentElement!;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    // ---- Global Fabric Styling Override ----
    fabric.Object.prototype.set({
      transparentCorners: false,
      cornerColor: "#ffffff",
      cornerStrokeColor: "#ea580c",
      borderColor: "#ea580c",
      cornerSize: 10,
      padding: 0,
      cornerStyle: "circle",
      borderScaleFactor: 2,
    });

    const canvas = new fabric.Canvas(el, {
      width: w,
      height: h,
      backgroundColor: CANVAS_BG,
      selection: true,
      selectionColor: "rgba(234, 88, 12, 0.1)",
      selectionBorderColor: "#ea580c",
      preserveObjectStacking: true,
    });

    canvasRef.current = canvas;

    canvas.on("object:moving", (e) => {
      if (e.target) {
        enforceArtboardClipping(e.target);
        canvas.requestRenderAll();
      }
    });
    canvas.on("object:modified", (e) => {
      if (e.target) enforceArtboardClipping(e.target);
    });
    canvas.on("object:added", (e) => {
      if (e.target) enforceArtboardClipping(e.target);
    });

    // ---- Selection Tracking ----
    const updateSelection = () => setActiveObject(canvas.getActiveObject() || null);
    canvas.on("selection:created", updateSelection);
    canvas.on("selection:updated", updateSelection);
    canvas.on("selection:cleared", updateSelection);

    // ---- ZOOM (mouse wheel) ----
    canvas.on("mouse:wheel", (opt) => {
      const e = opt.e as WheelEvent;
      e.preventDefault();
      e.stopPropagation();

      let z = canvas.getZoom() * (1 - e.deltaY / 400);
      z = Math.min(Math.max(z, 0.02), 10);

      canvas.zoomToPoint(new fabric.Point(e.offsetX, e.offsetY), z);
      setZoomState(z);
    });

    // ---- PAN (space+drag OR middle-click drag) ----
    canvas.on("mouse:down", (opt) => {
      const e = opt.e as MouseEvent;
      
      const target = opt.target;
      // Also check sub-targets if it's a group, or just direct target
      const artboardId = target && (target as any).artboardId;
      
      if (artboardId) {
        setSelectedArtboardId(artboardId);
      } else {
        setSelectedArtboardId(null);
      }

      if (spacePressed.current || e.button === 1) {
        isPanning.current = true;
        lastPanPoint.current = { x: e.clientX, y: e.clientY };
        canvas.defaultCursor = "grabbing";
        canvas.selection = false;
        opt.e.preventDefault();
      }
    });

    canvas.on("mouse:move", (opt) => {
      if (!isPanning.current || !lastPanPoint.current) return;
      const e = opt.e as MouseEvent;
      const vpt = canvas.viewportTransform!;
      vpt[4] += e.clientX - lastPanPoint.current.x;
      vpt[5] += e.clientY - lastPanPoint.current.y;
      canvas.setViewportTransform(vpt);
      lastPanPoint.current = { x: e.clientX, y: e.clientY };
    });

    canvas.on("mouse:up", () => {
      isPanning.current = false;
      lastPanPoint.current = null;
      if (!spacePressed.current) {
        canvas.defaultCursor = "default";
        canvas.selection = true;
      }
    });

    // ---- HISTORY & KEYBOARD ----
    const checkIsBusy = () => {
      const target = document.activeElement as HTMLElement;
      const isTyping = 
        target.tagName === "INPUT" || 
        target.tagName === "TEXTAREA" || 
        target.isContentEditable;

      const activeObj = canvas.getActiveObject();
      const isEditingText = activeObj && activeObj.type === "i-text" && (activeObj as fabric.IText).isEditing;
      return isTyping || isEditingText;
    };

    // Save initial state
    saveState();

    const handleModified = () => saveState();
    
    canvas.on('object:modified', handleModified);
    canvas.on('object:added', handleModified);
    canvas.on('object:removed', handleModified);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (checkIsBusy()) return;

      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
        e.preventDefault();
      } else if (e.code === "Space" && !e.repeat) {
        e.preventDefault();
        spacePressed.current = true;
        canvas.defaultCursor = "grab";
        canvas.selection = false;
        canvas.discardActiveObject();
        canvas.requestRenderAll();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        spacePressed.current = false;
        canvas.defaultCursor = "default";
        canvas.selection = true;
        canvas.requestRenderAll();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    // ---- RESIZE ----
    const onResize = () => {
      // Must use window inside timeout or strictly get from absolute parent
      requestAnimationFrame(() => {
        if (!el.parentElement) return;
        const pw = el.parentElement.clientWidth;
        const ph = el.parentElement.clientHeight;
        if (pw === 0 || ph === 0) return; // Ignore collapse 
        
        canvas.setDimensions({ width: pw, height: ph });
        canvas.requestRenderAll();
      });
    };
    window.addEventListener("resize", onResize);

    cleanupFns.current = [
      () => window.removeEventListener("keydown", handleKeyDown),
      () => window.removeEventListener("keyup", handleKeyUp),
      () => window.removeEventListener("resize", onResize),
      () => canvas.off('object:modified', handleModified),
      () => canvas.off('object:added', handleModified),
      () => canvas.off('object:removed', handleModified),
    ];

    return canvas;
  }, [enforceArtboardClipping, saveState, undo, redo]);

  const addArtboard = useCallback(
    (name: string, width: number, height: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const displayW = width * DISPLAY_SCALE;
      const displayH = height * DISPLAY_SCALE;

      // Calculate x offset from existing artboards using the ref (avoids stale closure)
      let xOffset = 60;
      for (const ab of artboardsRef.current) {
        xOffset += ab.width * DISPLAY_SCALE + ARTBOARD_GAP;
      }
      const yOffset = 60;

      const artId = `ab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      // White artboard rectangle
      const bg = new fabric.Rect({
        left: xOffset,
        top: yOffset,
        width: displayW,
        height: displayH,
        fill: "#ffffff",
        rx: 3,
        ry: 3,
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
        shadow: new fabric.Shadow({
          color: "rgba(0,0,0,0.35)",
          blur: 24,
          offsetX: 0,
          offsetY: 6,
        }),
      });
      (bg as any).artboardId = artId;
      (bg as any).role = 'background';
      canvas.add(bg);

      // Unified Label + Dimensions
      const headerText = `${name}  •  ${width} × ${height}`;
      const label = new fabric.FabricText(headerText, {
        left: xOffset,
        top: yOffset - 18,
        fontSize: 11,
        fill: "#a1a1aa", // Dim Zinc-400
        fontFamily: "Inter, sans-serif",
        originX: "left",
        originY: "bottom",
        selectable: false,
        evented: true, 
        hoverCursor: "pointer"
      });
      (label as any).artboardId = artId;
      (label as any).role = 'label';
      canvas.add(label);
      canvas.requestRenderAll();

      const artboard: Artboard = {
        id: artId,
        name,
        width,
        height,
        background: bg,
        label,
      };

      artboardsRef.current = [...artboardsRef.current, artboard];
      setArtboards([...artboardsRef.current]);

      // Refresh all objects so they recognize the new artboard area
      refreshAllClips();
    },
    [refreshAllClips]
  );

  const addArtboardAt = useCallback(
    (name: string, width: number, height: number, left: number, top: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const artId = `ab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const displayW = width * DISPLAY_SCALE;
      const displayH = height * DISPLAY_SCALE;

      const bg = new fabric.Rect({
        left,
        top,
        width: displayW,
        height: displayH,
        fill: "#ffffff",
        rx: 3,
        ry: 3,
        originX: "left",
        originY: "top",
        selectable: false,
        evented: false,
        shadow: new fabric.Shadow({
          color: "rgba(0,0,0,0.35)",
          blur: 24,
          offsetX: 0,
          offsetY: 6,
        }),
      });
      (bg as any).artboardId = artId;
      (bg as any).role = 'background';
      canvas.add(bg);

      const headerText = `${name}  •  ${width} × ${height}`;
      const label = new fabric.FabricText(headerText, {
        left: left,
        top: top - 18,
        fontSize: 11,
        fill: "#a1a1aa", // Dim Zinc-400
        fontFamily: "Inter, sans-serif",
        originX: "left",
        originY: "bottom",
        selectable: false,
        evented: true, 
        hoverCursor: "pointer"
      });
      (label as any).artboardId = artId;
      (label as any).role = 'label';
      canvas.add(label);
      canvas.requestRenderAll();

      const artboard: Artboard = {
        id: artId,
        name,
        width,
        height,
        background: bg,
        label,
      };

      artboardsRef.current = [...artboardsRef.current, artboard];
      setArtboards([...artboardsRef.current]);
      refreshAllClips();
      saveState();
    },
    [refreshAllClips, saveState]
  );

  const removeArtboardById = useCallback((id: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ab = artboardsRef.current.find(a => a.id === id);
    if (!ab) return;

    canvas.remove(ab.background);
    canvas.remove(ab.label);

    artboardsRef.current = artboardsRef.current.filter(a => a.id !== id);
    setArtboards([...artboardsRef.current]);

    refreshAllClips();
    canvas.requestRenderAll();
  }, [refreshAllClips]);

  const removeArtboard = useCallback(() => {
    if (artboardsRef.current.length === 0) return;
    const last = artboardsRef.current[artboardsRef.current.length - 1];
    removeArtboardById(last.id);
  }, [removeArtboardById]);

  const addText = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Determine placement (Center of selected artboard, or first artboard, or fallback to viewport)
    const activeArtboard = artboardsRef.current.find(a => a.id === selectedArtboardId) || artboardsRef.current[0];
    let left, top;
    
    if (activeArtboard) {
      const bg = activeArtboard.background;
      left = bg.left! + (bg.getScaledWidth() / 2);
      top = bg.top! + (bg.getScaledHeight() / 2);
    } else {
      const center = canvas.getVpCenter();
      left = center.x;
      top = center.y;
    }
    
    const text = new fabric.IText("Double click to edit", {
      left,
      top,
      originX: "center",
      originY: "center",
      fontFamily: "Space Grotesk, sans-serif",
      fontSize: 48,
      fill: "#000000",
      editable: true,
      transparentCorners: false,
      cornerColor: "#ffffff",
      cornerStrokeColor: "#ea580c",
      borderColor: "#ea580c",
      cornerSize: 10,
      padding: 0,
      cornerStyle: "circle",
      borderScaleFactor: 2,
    });
    
    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.requestRenderAll();
  }, [selectedArtboardId]);

  const addRect = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const activeArtboard = artboardsRef.current.find(a => a.id === selectedArtboardId) || artboardsRef.current[0];
    let left, top;
    
    if (activeArtboard) {
      const bg = activeArtboard.background;
      left = bg.left! + (bg.getScaledWidth() / 2);
      top = bg.top! + (bg.getScaledHeight() / 2);
    } else {
      const center = canvas.getVpCenter();
      left = center.x;
      top = center.y;
    }
    
    const rect = new fabric.Rect({
      left,
      top,
      originX: "center",
      originY: "center",
      width: 200,
      height: 200,
      fill: "#e5e5e5",
      rx: 16,
      ry: 16,
      transparentCorners: false,
      cornerColor: "#ffffff",
      cornerStrokeColor: "#ea580c",
      borderColor: "#ea580c",
      cornerSize: 10,
      padding: 0,
      cornerStyle: "circle",
      borderScaleFactor: 2,
    });
    
    canvas.add(rect);
    canvas.setActiveObject(rect);
    canvas.requestRenderAll();
  }, [selectedArtboardId]);

  const addCircle = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const activeArtboard = artboardsRef.current.find(a => a.id === selectedArtboardId) || artboardsRef.current[0];
    let left, top;
    
    if (activeArtboard) {
      const bg = activeArtboard.background;
      left = bg.left! + (bg.getScaledWidth() / 2);
      top = bg.top! + (bg.getScaledHeight() / 2);
    } else {
      const center = canvas.getVpCenter();
      left = center.x;
      top = center.y;
    }
    
    const circle = new fabric.Circle({
      left,
      top,
      originX: "center",
      originY: "center",
      radius: 100,
      fill: "#e5e5e5",
      transparentCorners: false,
      cornerColor: "#ffffff",
      cornerStrokeColor: "#ea580c",
      borderColor: "#ea580c",
      cornerSize: 10,
      padding: 0,
      cornerStyle: "circle",
      borderScaleFactor: 2,
    });
    
    canvas.add(circle);
    canvas.setActiveObject(circle);
    canvas.requestRenderAll();
  }, [selectedArtboardId]);

  const addImage = useCallback((url: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    fabric.FabricImage.fromURL(url).then((img) => {
      const activeArtboard = artboardsRef.current.find(a => a.id === selectedArtboardId) || artboardsRef.current[0];
      let left, top;
      
      if (activeArtboard) {
        const bg = activeArtboard.background;
        left = bg.left! + (bg.getScaledWidth() / 2);
        top = bg.top! + (bg.getScaledHeight() / 2);
      } else {
        const center = canvas.getVpCenter();
        left = center.x;
        top = center.y;
      }

      img.set({
        left,
        top,
        originX: "center",
        originY: "center",
        transparentCorners: false,
        cornerColor: "#ffffff",
        cornerStrokeColor: "#ea580c",
        borderColor: "#ea580c",
        cornerSize: 10,
        padding: 0,
        cornerStyle: "circle",
        borderScaleFactor: 2,
      });

      // Scale down if too large
      const maxW = 400;
      if (img.width! > maxW) {
        img.scaleToWidth(maxW);
      }

      canvas.add(img);
      canvas.setActiveObject(img);
      canvas.requestRenderAll();
    });
  }, [selectedArtboardId]);

  const setZoom = useCallback((newZoom: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const z = Math.min(Math.max(newZoom, 0.02), 10);
    const center = canvas.getCenterPoint();
    canvas.zoomToPoint(center, z);
    setZoomState(z);
  }, []);

  const fitToScreen = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
    setZoomState(1);
    canvas.requestRenderAll();
  }, []);

  const disposeCanvas = useCallback(() => {
    cleanupFns.current.forEach((fn) => fn());
    cleanupFns.current = [];
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.dispose();
      canvasRef.current = null;
    }
    artboardsRef.current = [];
    setArtboards([]);
  }, []);

  const exportArtboards = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas || artboardsRef.current.length === 0) return;

    // 1. Prepare for export
    canvas.discardActiveObject(); // ensure no handles
    
    // Hide UI elements (labels, dimensions)
    artboardsRef.current.forEach(ab => {
      ab.label.set("visible", false);
    });
    
    // Force render to apply visibility changes
    canvas.requestRenderAll();

    // 2. Export each artboard
    for (const ab of artboardsRef.current) {
      const bg = ab.background;
      
      const dataUrl = canvas.toDataURL({
        format: "png",
        multiplier: 1,
        left: bg.left!,
        top: bg.top!,
        width: bg.width! * bg.scaleX!,
        height: bg.height! * bg.scaleY!,
      });

      // Trigger download
      const link = document.createElement("a");
      link.download = `${ab.name.toLowerCase().replace(/\s+/g, '-')}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Brief pause to not crash the browser with multiple huge dataURLs at once
      await new Promise(r => setTimeout(r, 200));
    }

    // 3. Restore UI
    artboardsRef.current.forEach(ab => {
      ab.label.set("visible", true);
    });
    canvas.requestRenderAll();
  }, []);

  // Expose to window for the top bar to access easily layout-wise
  useEffect(() => {
    (window as any).exportArtboards = exportArtboards;
    return () => {
      delete (window as any).exportArtboards;
    };
  }, [exportArtboards]);

  return (
    <WorkspaceContext.Provider
      value={{
        canvasRef,
        artboards,
        selectedArtboardId,
        setSelectedArtboardId,
        zoom,
        activeObject,
        initCanvas,
        addArtboard,
        addArtboardAt,
        removeArtboard,
        removeArtboardById,
        addText,
        addRect,
        addCircle,
        addImage,
        exportArtboards,
        setZoom,
        fitToScreen,
        undo,
        redo,
        disposeCanvas,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}
