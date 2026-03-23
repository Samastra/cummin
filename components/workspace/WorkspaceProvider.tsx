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
  label: fabric.Text;
}

interface Asset {
  id: string;
  name: string;
  url: string;
  type: 'image';
  size: number;
  timestamp: number;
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
  updateArtboard: (id: string, updates: Partial<{ width: number; height: number; fill: any }>) => void;
  addMockup: (style: any) => void;
  addAssetToCanvas: (url: string) => void;
  replaceMockupContent: (url: string) => void;
  disposeCanvas: () => void;
  assets: Asset[];
  uploadAssets: (files: FileList | null) => void;
  removeAsset: (id: string) => void;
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
export const DISPLAY_SCALE = 0.25;

// ---- Global Fabric Styling Override (Premium Look) ----
const PREMIUM_CONTROLS = {
  transparentCorners: false,
  cornerColor: "#ffffff",
  cornerStrokeColor: "#ea580c",
  borderColor: "#ea580c",
  cornerSize: 10,
  padding: 0,
  cornerStyle: "circle" as const,
  borderScaleFactor: 2,
};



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
  const [assets, setAssets] = useState<Asset[]>([]);
  const isPanning = useRef(false);
  const lastPanPoint = useRef<{ x: number; y: number } | null>(null);
  const spacePressed = useRef(false);
  const undoStack = useRef<string[]>([]);
  const redoStack = useRef<string[]>([]);
  const isHandlingUndoRedo = useRef(false);
  const hasDuplicatedThisDrag = useRef(false);
  const originalPos = useRef({ left: 0, top: 0 });
  const cleanupFns = useRef<Array<() => void>>([]);

  // ---- Artboard Clipping Isolation Engine ----
  const enforceArtboardClipping = useCallback((obj: fabric.Object) => {
    const canvas = canvasRef.current;
    if (!canvas || !obj) return;

    // Never clip artboard technical elements (labels, backgrounds)
    if ((obj as any).artboardId) return;

    // Only apply global clipping to TOP-LEVEL objects
    // Member objects are naturally clipped by their parents (if parents are clipped)
    if (obj.group) return;

    // Never clip mockup-screens (individual masks) from the global engine
    // as they manage their own relative masking.
    if ((obj as any).role === "mockup-screen") return;

    // Skip technical UI elements
    if (!obj.selectable && !obj.evented) return;

    if (artboardsRef.current.length === 0) {
      obj.set({ clipPath: undefined });
      canvas.requestRenderAll();
      return;
    }

    // Build artboard union path
    let pathStr = "";
    for (const ab of artboardsRef.current) {
      const bg = ab.background;
      if (!bg || !bg.canvas) continue; // Ensure it's active on the current canvas
      const l = bg.left ?? 0;
      const t = bg.top ?? 0;
      const w = bg.getScaledWidth();
      const h = bg.getScaledHeight();
      pathStr += `M ${l} ${t} L ${l + w} ${t} L ${l + w} ${t + h} L ${l} ${t + h} Z `;
    }

    if (!pathStr) {
      obj.set({ clipPath: undefined });
    } else {
      const clipPath = new fabric.Path(pathStr, {
        absolutePositioned: true,
      });

      obj.set({
        clipPath,
        objectCaching: false,
        dirty: true,
      });
    }
    canvas.requestRenderAll();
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
          label: objects.find(o => (o as any).artboardId === d.id && (o as any).role === 'label') as fabric.Text,
        };
      });

      artboardsRef.current = restoredArtboards;
      setArtboards(restoredArtboards); 
      refreshAllClips(); // Re-sync clipping after undo
      canvas.requestRenderAll();
      isHandlingUndoRedo.current = false;
    });
  }, [refreshAllClips]);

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
          label: objects.find(o => (o as any).artboardId === d.id && (o as any).role === 'label') as fabric.Text,
        };
      });

      artboardsRef.current = restoredArtboards;
      setArtboards(restoredArtboards);
      refreshAllClips(); // Re-sync clipping after redo
      canvas.requestRenderAll();
      isHandlingUndoRedo.current = false;
    });
  }, [refreshAllClips]);

  const uploadAssets = useCallback((files: FileList | null) => {
    if (!files) return;
    
    const newAssets: Asset[] = Array.from(files).map(file => ({
      id: `asset-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      url: URL.createObjectURL(file),
      type: 'image',
      size: file.size,
      timestamp: Date.now()
    }));

    setAssets(prev => [...newAssets, ...prev]); // Most recent first
  }, []);

  const removeAsset = useCallback((id: string) => {
    setAssets(prev => prev.filter(a => a.id !== id));
  }, []);

  const initCanvas = useCallback((el: HTMLCanvasElement) => {
    // Prevent double init
    if (canvasRef.current && !canvasRef.current.disposed) {
      return canvasRef.current;
    }

    const parent = el.parentElement!;
    const w = parent.clientWidth;
    const h = parent.clientHeight;

    const canvas = new fabric.Canvas(el, {
      width: w,
      height: h,
      backgroundColor: CANVAS_BG,
      selection: true,
      selectionColor: "rgba(234, 88, 12, 0.1)",
      selectionBorderColor: "#ea580c",
      preserveObjectStacking: true,
      defaultCursor: "default",
      hoverCursor: "default",
    });

    canvasRef.current = canvas;

    // REBOOT: If we had artboards in memory, re-add them to the new canvas
    if (artboardsRef.current.length > 0) {
      artboardsRef.current.forEach(ab => {
        canvas.add(ab.background);
        canvas.add(ab.label);
      });
      // Force immediate refresh of all clips once artboards are back
      canvas.getObjects().forEach(obj => enforceArtboardClipping(obj));
    }

    canvas.on("object:moving", (e) => {
      const target = e.target;
      if (target) {
        const mouseEvent = e.e as MouseEvent;
        const isAltPressed = mouseEvent && mouseEvent.altKey;

        // Alt-Drag Duplication: Check if Alt is pressed during drag and we haven't duplicated yet
        if (!hasDuplicatedThisDrag.current && isAltPressed) {
          hasDuplicatedThisDrag.current = true;
          
          target.clone(['artboardId', 'role', 'mockupType', 'isScreen']).then((cloned: fabric.Object) => {
            cloned.set({
              left: originalPos.current.left,
              top: originalPos.current.top,
            });
            // Ensure children also keep their roles if it's a group
            if (cloned.type === 'group') {
              (cloned as fabric.Group).getObjects().forEach((child, i) => {
                const originalChild = (target as fabric.Group).getObjects()[i];
                if (originalChild) {
                  (child as any).role = (originalChild as any).role;
                  (child as any).isScreen = (originalChild as any).isScreen;
                }
              });
            }

            if (cloned.type === 'activeSelection') {
              (cloned as fabric.ActiveSelection).getObjects().forEach(obj => {
                canvas.add(obj);
                enforceArtboardClipping(obj);
              });
            } else {
              canvas.add(cloned);
              enforceArtboardClipping(cloned);
            }
            
            canvas.requestRenderAll();
          });
        }
        enforceArtboardClipping(target);
        canvas.requestRenderAll();
      }
    });
    canvas.on("object:modified", (e) => {
      if (e.target) enforceArtboardClipping(e.target);
    });
    canvas.on("object:added", (e) => {
      const target = e.target;
      if (target) {
        enforceArtboardClipping(target);
        // Fail-safe check for corner styling
        if (target.cornerStyle !== "circle") {
          target.set(PREMIUM_CONTROLS);
        }
      }
    });

    // ---- Selection Tracking & Styling Enforcement ----
    const applyPremiumStyling = (obj: fabric.Object) => {
      obj.set({
        transparentCorners: false,
        cornerColor: "#ffffff",
        cornerStrokeColor: "#ea580c",
        borderColor: "#ea580c",
        cornerSize: 10,
        padding: 0,
        cornerStyle: "circle",
        borderScaleFactor: 2,
      });
    };

    const updateSelection = () => {
      const activeObj = canvas.getActiveObject();
      if (activeObj) {
        applyPremiumStyling(activeObj);
        canvas.requestRenderAll();
        setActiveObject(activeObj);
      } else {
        setActiveObject(null);
      }
    };
    
    canvas.on("selection:created", updateSelection);
    canvas.on("selection:updated", updateSelection);
    canvas.on("selection:cleared", () => setActiveObject(null));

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

      // Selection Track & Duplication Start
      if (target && !(target as any).artboardId) {
        hasDuplicatedThisDrag.current = false;
        originalPos.current = { 
          left: target.left || 0, 
          top: target.top || 0 
        };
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
        canvas.hoverCursor = "default";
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
        canvas.hoverCursor = "grab";
        canvas.selection = false;
        canvas.discardActiveObject();
        canvas.requestRenderAll();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        spacePressed.current = false;
        if (canvasRef.current) {
          canvasRef.current.defaultCursor = "default";
          canvasRef.current.hoverCursor = "default";
          canvasRef.current.selection = true;
          canvasRef.current.requestRenderAll();
        }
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
      () => {
        if (!canvas.disposed) {
          canvas.off('object:modified', handleModified);
          canvas.off('object:added', handleModified);
          canvas.off('object:removed', handleModified);
        }
      },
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
      const label = new fabric.Text(headerText, {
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
      const label = new fabric.Text(headerText, {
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

  const addAssetToCanvas = useCallback((url: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    fabric.FabricImage.fromURL(url).then((img) => {
      // Find placement artboard
      const activeArtboard = artboardsRef.current.find(a => a.id === selectedArtboardId) || artboardsRef.current[0];
      
      if (activeArtboard) {
        const bg = activeArtboard.background;
        img.scaleToWidth(bg.getScaledWidth() * 0.8);
        img.set({
          left: bg.left! + (bg.getScaledWidth() / 2),
          top: bg.top! + (bg.getScaledHeight() / 2),
          originX: 'center',
          originY: 'center'
        });
      } else {
        img.scaleToWidth(200);
        canvas.centerObject(img);
      }

      canvas.add(img);
      enforceArtboardClipping(img);
      canvas.setActiveObject(img);
      canvas.requestRenderAll();
      saveState();
    });
  }, [selectedArtboardId, enforceArtboardClipping]);

  const addMockup = useCallback((style: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const activeArtboard = artboardsRef.current.find(a => a.id === selectedArtboardId) || artboardsRef.current[0];
    let left = 200, top = 200;
    
    if (activeArtboard) {
      const bg = activeArtboard.background;
      left = bg.left! + (bg.getScaledWidth() / 2);
      top = bg.top! + (bg.getScaledHeight() / 2);
    }

    if (style.type === "borderless") {
      const rect = new fabric.Rect({
        left,
        top,
        width: style.width,
        height: style.height,
        fill: "#262626", // Dark placeholder
        rx: style.cornerRadius,
        ry: style.cornerRadius,
        originX: "center",
        originY: "center",
        stroke: "#333",
        strokeWidth: 1,
      });
      (rect as any).role = "mockup-screen";
      (rect as any).mockupType = "borderless";
      canvas.add(rect);
      canvas.setActiveObject(rect);
    } else if (style.type === "flat") {
      fabric.loadSVGFromString(style.svgPath!).then(({ objects }) => {
        const filteredObjects = objects.filter((o): o is fabric.Object => o !== null);
        
        const frame = filteredObjects.find(o => (o as any).type === 'rect' && o.fill !== '#000');
        const screen = filteredObjects.find(o => (o as any).type === 'rect' && o.fill === '#000');
        
        if (screen) {
          (screen as any).role = "mockup-screen";
          (screen as any).isScreen = true; // Extra flag for robustness
          screen.set({ fill: "#171717" });
        }

        const group = new fabric.Group(filteredObjects, {
          left,
          top,
          originX: "center",
          originY: "center",
        });
        (group as any).role = "mockup-group";
        (group as any).mockupType = "flat";
        
        canvas.add(group);
        canvas.setActiveObject(group);
        canvas.requestRenderAll();
      });
    } else if (style.type === "perspective") {
      const points = style.perspectiveData.points;
      const poly = new fabric.Polygon(points, {
        left,
        top,
        fill: "#171717",
        stroke: "rgba(255,255,255,0.1)",
        strokeWidth: 1,
        originX: "center",
        originY: "center",
      });
      (poly as any).role = "mockup-screen";
      (poly as any).mockupType = "perspective";
      canvas.add(poly);
      canvas.setActiveObject(poly);
    }

    canvas.requestRenderAll();
    saveState();
  }, [selectedArtboardId, saveState]);

  const replaceMockupContent = useCallback((url: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const activeObj = canvas.getActiveObject();
    if (!activeObj) return;

    let mockupGroup: fabric.Group | null = null;
    let screenObj: fabric.Object | null = null;

    // Identify screen position and container
    if ((activeObj as any).role === "mockup-group" || activeObj.type === "group") {
      mockupGroup = activeObj as fabric.Group;
      screenObj = mockupGroup.getObjects().find(o => (o as any).role === "mockup-screen" || (o as any).isScreen) || null;
      
      // Fallback: Find the second-to-top object if role is missing (common in flat SVGs)
      if (!screenObj && mockupGroup.getObjects().length >= 2) {
        screenObj = mockupGroup.getObjects().find(o => o.type === 'rect' && (o.width > 100)) || null;
      }
    } else if ((activeObj as any).role === "mockup-screen" || (activeObj as any).isScreen) {
      screenObj = activeObj;
      mockupGroup = (screenObj as any).group as fabric.Group || null;
    }

    if (!screenObj) {
      console.warn("No mockup screen found in selection");
      return;
    }

    fabric.FabricImage.fromURL(url).then((img) => {
      // Use getCenterPoint() which returns coordinates relative to the parent (group or canvas)
      const center = screenObj!.getCenterPoint();
      const targetW = screenObj!.getScaledWidth();
      const targetH = screenObj!.getScaledHeight();
      
      const scale = Math.max(targetW / img.width!, targetH / img.height!);
      
      img.set({
        scaleX: scale,
        scaleY: scale,
        originX: "center",
        originY: "center",
        left: center.x,
        top: center.y,
        angle: screenObj!.angle,
        skewX: screenObj!.skewX,
        skewY: screenObj!.skewY,
      });

      // Clip path for the image based on the screen object's shape
      const clipPath = new fabric.Rect({
        width: targetW,
        height: targetH,
        rx: (screenObj!.type === "rect" ? (screenObj as fabric.Rect).rx : 0) * (screenObj!.scaleX || 1),
        ry: (screenObj!.type === "rect" ? (screenObj as fabric.Rect).ry : 0) * (screenObj!.scaleY || 1),
        originX: "center",
        originY: "center",
      });
      img.set({ clipPath });
      
      (img as any).role = "mockup-screen";

      if (mockupGroup) {
        const index = mockupGroup.getObjects().indexOf(screenObj!);
        mockupGroup.remove(screenObj!);
        if ((mockupGroup as any).insertAt) {
          (mockupGroup as any).insertAt(index, img);
        } else {
          mockupGroup.add(img);
        }
      } else {
        // Stand-alone replacement (Borderless/Perspective)
        (img as any).mockupType = (screenObj as any).mockupType;
        const index = canvas.getObjects().indexOf(screenObj!);
        
        canvas.remove(screenObj!);
        canvas.insertAt(index, img);
        canvas.setActiveObject(img);
      }

      canvas.requestRenderAll();
      saveState();
    });
  }, [saveState]);

  const setZoom = useCallback((newZoom: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const z = Math.min(Math.max(newZoom, 0.02), 10);
    const center = canvas.getCenterPoint();
    canvas.zoomToPoint(center, z);
    setZoomState(z);
  }, []);

  const updateArtboard = useCallback((id: string, updates: Partial<{ width: number; height: number; fill: any }>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ab = artboardsRef.current.find(a => a.id === id);
    if (!ab) return;

    if (updates.width !== undefined || updates.height !== undefined) {
      const newWidth = updates.width ?? ab.width;
      const newHeight = updates.height ?? ab.height;
      
      const displayW = newWidth * DISPLAY_SCALE;
      const displayH = newHeight * DISPLAY_SCALE;
      
      ab.background.set({ width: displayW, height: displayH });
      
      // Update metadata
      ab.width = newWidth;
      ab.height = newHeight;
      
      const headerText = `${ab.name}  •  ${newWidth} × ${newHeight}`;
      ab.label.set("text", headerText);
    }

    if (updates.fill !== undefined) {
      ab.background.set("fill", updates.fill);
    }

    refreshAllClips();
    canvas.requestRenderAll();
    saveState();
  }, [refreshAllClips, saveState]);

  const fitToScreen = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
    setZoomState(1);
    canvas.requestRenderAll();
  }, []);

  const disposeCanvas = useCallback(() => {
    cleanupFns.current.forEach((fn) => {
      try { fn(); } catch (e) { console.error("Cleanup error", e); }
    });
    cleanupFns.current = [];
    
    const canvas = canvasRef.current;
    if (canvas && !canvas.disposed) {
      // In Fabric 7, dispose is async, but we clear our ref immediately 
      // to avoid race conditions during re-mounting.
      canvas.dispose().catch(e => console.error("Canvas dispose error", e));
      canvasRef.current = null;
    }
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
        updateArtboard,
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
        addMockup,
        addAssetToCanvas,
        replaceMockupContent,
        exportArtboards,
        setZoom,
        fitToScreen,
        undo,
        redo,
        disposeCanvas,
        assets,
        uploadAssets,
        removeAsset,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}
