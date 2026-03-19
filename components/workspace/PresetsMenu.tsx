"use client";

import { useWorkspace } from "./WorkspaceProvider";
import { ARTBOARD_PRESETS, PRESET_CATEGORIES, getPresetsByCategory } from "@/lib/artboard-presets";
import { X, Trash2, PlusCircle, MinusCircle } from "lucide-react";
import { useState } from "react";

interface PresetsMenuProps {
  onClose: () => void;
}

export default function PresetsMenu({ onClose }: PresetsMenuProps) {
  const { addArtboard, artboards, removeArtboardById } = useWorkspace();
  const [activeTab, setActiveTab] = useState<"add" | "remove">("add");
  const grouped = getPresetsByCategory();

  const handleAdd = (name: string, w: number, h: number) => {
    // Determine screen number based on existing artboards
    const nextNum = artboards.length + 1;
    addArtboard(`${name} ${nextNum}`, w, h);
    onClose();
  };

  return (
    <>
      {/* Click-out backdrop */}
      <div 
        className="fixed inset-0 z-50 cursor-default" 
        onClick={onClose}
      />
      
      <div className="absolute left-20 top-1/2 z-[60] w-80 -translate-y-1/2 rounded-2xl border border-white/[0.06] bg-[#0d0d0d]/95 p-4 shadow-[0_16px_40px_rgba(0,0,0,0.8)] backdrop-blur-3xl animate-in fade-in slide-in-from-left-4 duration-200">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex bg-white/[0.04] p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab("add")}
            className={`flex items-center gap-2 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded-lg transition-all ${
              activeTab === "add" ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:text-[#ececec]"
            }`}
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Add
          </button>
          <button 
            onClick={() => setActiveTab("remove")}
            className={`flex items-center gap-2 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded-lg transition-all ${
              activeTab === "remove" ? "bg-red-500/80 text-white shadow-lg" : "text-muted-foreground hover:text-[#ececec]"
            }`}
          >
            <MinusCircle className="h-3.5 w-3.5" />
            Remove
          </button>
        </div>
        <button 
          onClick={onClose}
          className="rounded-lg p-1 text-muted-foreground hover:bg-white/[0.08] hover:text-[#ececec]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
        {activeTab === "add" ? (
          PRESET_CATEGORIES.map((cat) => {
            const items = grouped[cat.id] || [];
            if (items.length === 0) return null;
            const Icon = cat.icon;

            return (
              <div key={cat.id}>
                <div className="mb-2 flex items-center gap-2 px-1">
                  <Icon className="h-4 w-4 text-primary" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    {cat.name}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-1">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleAdd(item.name, item.width, item.height)}
                      className="flex flex-col items-start rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/[0.06] group"
                    >
                      <span className="text-xs font-medium text-[#ececec] group-hover:text-primary transition-colors">
                        {item.name}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {item.width} × {item.height} px
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })
        ) : (
          <div className="space-y-2">
            {artboards.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                No active artboards to remove.
              </div>
            ) : (
              artboards.map((ab) => (
                <div 
                  key={ab.id}
                  className="flex items-center justify-between rounded-xl bg-white/[0.04] p-3 border border-white/[0.02]"
                >
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-[#ececec]">{ab.name}</span>
                    <span className="text-[10px] text-muted-foreground">{ab.width} × {ab.height} px</span>
                  </div>
                  <button 
                    onClick={() => removeArtboardById(ab.id)}
                    className="rounded-lg p-2 text-red-400 hover:bg-red-400/10 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
    </>
  );
}
