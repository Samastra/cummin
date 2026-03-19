"use client";

import { Image as ImageIcon, SlidersHorizontal, Send, ChevronDown } from "lucide-react";

export default function AIPromptBar() {
  return (
    <div 
      className="absolute bottom-10 z-20 w-[650px] -translate-x-1/2"
      style={{ left: 'calc(50% - 150px)' }} // Centers it taking the 300px right panel into account
    >
      <div className="flex flex-col gap-3 rounded-[20px] border border-white/[0.06] bg-[#0d0d0d]/95 p-3.5 shadow-[0_16px_40px_rgba(0,0,0,0.8)] backdrop-blur-3xl transition-all focus-within:border-white/[0.12]">
        <textarea
          placeholder="Mix this image with another one attached..."
          className="w-full resize-none bg-transparent text-sm text-[#ececec] placeholder:text-muted-foreground outline-none"
          rows={1}
          autoFocus
        />
        
        <div className="flex items-center justify-between">
          <button className="flex items-center gap-2 rounded-xl bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#ececec] transition-colors hover:bg-white/[0.08]">
            <ImageIcon className="h-4 w-4" />
            Add Image
          </button>
          
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3.5 py-1.5 transition-colors hover:bg-white/[0.08]">
              <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
              <div className="text-left font-[family-name:var(--font-space-grotesk)] leading-tight">
                <div className="text-[10px] text-muted-foreground font-medium">Model</div>
                <div className="text-xs font-semibold text-[#ececec]">Nano Banana</div>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground ml-1" />
            </button>
            <button className="flex items-center gap-2 rounded-xl bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-white/[0.08]">
              <Send className="h-4 w-4" />
              Generate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
