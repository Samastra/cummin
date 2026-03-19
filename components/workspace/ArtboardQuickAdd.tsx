"use client";

import { useWorkspace } from "./WorkspaceProvider";
import { Plus } from "lucide-react";
import { useState, useEffect } from "react";
import * as fabric from "fabric";

export default function ArtboardQuickAdd() {
  const { selectedArtboardId, artboards, canvasRef, addArtboardAt, setSelectedArtboardId } = useWorkspace();
  const [position, setPosition] = useState<{ left: number, top: number, width: number, height: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !selectedArtboardId) {
      setPosition(null);
      return;
    }

    const update = () => {
      const activeArtboard = artboards.find(a => a.id === selectedArtboardId);
      if (!activeArtboard) {
        setPosition(null);
        return;
      }

      const bg = activeArtboard.background;
      const vpt = canvas.viewportTransform;
      if (!vpt) return;
      
      // Get bounding box in viewport coordinates
      const tl = fabric.util.transformPoint(new fabric.Point(bg.left!, bg.top!), vpt);
      const br = fabric.util.transformPoint(new fabric.Point(bg.left! + bg.getScaledWidth(), bg.top! + bg.getScaledHeight()), vpt);

      setPosition({
        left: tl.x,
        top: tl.y,
        width: br.x - tl.x,
        height: br.y - tl.y
      });
    };

    update();
    canvas.on("after:render", update);
    return () => { canvas.off("after:render", update); };
  }, [selectedArtboardId, artboards, canvasRef]);

  if (!position) return null;

  const btnStyle = "absolute z-[70] flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white shadow-lg transition-transform hover:scale-125 active:scale-95 pointer-events-auto border border-white/20";
  const iconSize = "h-3.5 w-3.5 stroke-[3]";
  
  const ARTBOARD_GAP = 40; 

  const getTargetRect = (dir: 'top' | 'bottom' | 'left' | 'right') => {
    const ab = artboards.find(a => a.id === selectedArtboardId);
    if (!ab) return null;

    let targetLeft = ab.background.left!;
    let targetTop = ab.background.top!;
    const dw = ab.background.getScaledWidth();
    const dh = ab.background.getScaledHeight();

    if (dir === 'left') targetLeft -= (dw + ARTBOARD_GAP);
    if (dir === 'right') targetLeft += (dw + ARTBOARD_GAP);
    if (dir === 'top') targetTop -= (dh + ARTBOARD_GAP + 25);
    if (dir === 'bottom') targetTop += (dh + ARTBOARD_GAP + 25);

    return { left: targetLeft, top: targetTop, width: dw, height: dh };
  };

  const isAvailable = (dir: 'top' | 'bottom' | 'left' | 'right') => {
    const target = getTargetRect(dir);
    if (!target) return false;

    // AABB collision check with other artboards
    return !artboards.some(ab => {
      if (ab.id === selectedArtboardId) return false;
      
      const otherL = ab.background.left!;
      const otherT = ab.background.top!;
      const otherW = ab.background.getScaledWidth();
      const otherH = ab.background.getScaledHeight();

      // Check for overlap with a small tolerance (10px) to allow for minor misalignments
      const tolerance = 10;
      return !(
        target.left + target.width - tolerance <= otherL ||
        target.left + tolerance >= otherL + otherW ||
        target.top + target.height - tolerance <= otherT ||
        target.top + tolerance >= otherT + otherH
      );
    });
  };

  const handleAdd = (dir: 'top' | 'bottom' | 'left' | 'right') => {
    const target = getTargetRect(dir);
    if (!target) return;

    const ab = artboards.find(a => a.id === selectedArtboardId)!;
    
    // Attempt to increment the number if it ends in one
    const nameMatch = ab.name.match(/^(.*?)(\d+)$/);
    let newName = ab.name;
    if (nameMatch) {
      const base = nameMatch[1];
      const num = parseInt(nameMatch[2], 10);
      newName = `${base}${num + 1}`;
    } else {
      newName = `${ab.name} Copy`;
    }

    addArtboardAt(newName, ab.width, ab.height, target.left, target.top);
    setSelectedArtboardId(null); 
  };

  const showTop = isAvailable('top');
  const showBottom = isAvailable('bottom');
  const showLeft = isAvailable('left');
  const showRight = isAvailable('right');

  return (
    <div 
      className="pointer-events-none absolute z-[70]"
      style={{
        left: position.left,
        top: position.top,
        width: position.width,
        height: position.height
      }}
    >
      {/* Top */}
      {showTop && (
        <button 
          onClick={() => handleAdd('top')}
          className={btnStyle} 
          style={{ top: -35, left: '50%', transform: 'translateX(-50%)' }}
          title="Add Artboard Above"
        >
          <Plus className={iconSize} />
        </button>
      )}
      {/* Bottom */}
      {showBottom && (
        <button 
          onClick={() => handleAdd('bottom')}
          className={btnStyle} 
          style={{ bottom: -35, left: '50%', transform: 'translateX(-50%)' }}
          title="Add Artboard Below"
        >
          <Plus className={iconSize} />
        </button>
      )}
      {/* Left */}
      {showLeft && (
        <button 
          onClick={() => handleAdd('left')}
          className={btnStyle} 
          style={{ left: -35, top: '50%', transform: 'translateY(-50%)' }}
          title="Add Artboard Left"
        >
          <Plus className={iconSize} />
        </button>
      )}
      {/* Right */}
      {showRight && (
        <button 
          onClick={() => handleAdd('right')}
          className={btnStyle} 
          style={{ right: -35, top: '50%', transform: 'translateY(-50%)' }}
          title="Add Artboard Right"
        >
          <Plus className={iconSize} />
        </button>
      )}
    </div>
  );
}
