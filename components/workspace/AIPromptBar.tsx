import { useState, useRef, useEffect, useCallback } from "react";
import { Image as ImageIcon, SlidersHorizontal, Send, ChevronDown, Layout, User } from "lucide-react";
import { useWorkspace } from "./WorkspaceProvider";

export default function AIPromptBar() {
  const { artboards, assets } = useWorkspace();
  const [menu, setMenu] = useState<{
    visible: boolean;
    type: '@' | '/';
    filter: string;
    index: number;
    range: Range | null;
  }>({ visible: false, type: '@', filter: '', index: 0, range: null });
  
  const contentRef = useRef<HTMLDivElement>(null);

  const handleInput = () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    
    const range = selection.getRangeAt(0);
    const textBefore = range.startContainer.textContent?.slice(0, range.startOffset) || "";
    
    const lastAt = textBefore.lastIndexOf('@');
    const lastSlash = textBefore.lastIndexOf('/');
    const triggerIndex = Math.max(lastAt, lastSlash);

    if (triggerIndex !== -1 && (triggerIndex === 0 || textBefore[triggerIndex - 1] === ' ')) {
      const type = textBefore[triggerIndex] as '@' | '/';
      const filter = textBefore.slice(triggerIndex + 1);
      
      // Store the range where the trigger starts for later replacement
      const menuRange = range.cloneRange();
      menuRange.setStart(range.startContainer, triggerIndex);
      
      setMenu({ visible: true, type, filter, index: 0, range: menuRange });
    } else {
      setMenu(m => ({ ...m, visible: false }));
    }
  };

  const selectItem = (name: string) => {
    if (!menu.range) return;
    
    // Create the capsule element
    const pill = document.createElement('span');
    pill.contentEditable = 'false';
    const isArtboard = menu.type === '@';
    
    // Minimal aesthetic matching the canvas/UI
    pill.className = `inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 mx-1 text-[11px] font-medium border align-middle select-none transition-all bg-white/[0.06] border-white/[0.08] text-[#ececec] shadow-sm`;
    
    // Use SVGs for icons directly to ensure they render in contentEditable
    const iconHtml = isArtboard 
      ? `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="opacity-70"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" x2="21" y1="9" y2="9"/><line x1="9" x2="9" y1="21" y2="9"/></svg>`
      : `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="opacity-70"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`;

    pill.innerHTML = `${iconHtml}<span>${name}</span>`;
    
    // Replace the trigger+filter text with the pill
    menu.range.deleteContents();
    menu.range.insertNode(pill);
    
    // Move cursor after the pill
    const afterPill = document.createTextNode('\u00A0'); // Add a space
    pill.after(afterPill);
    
    const selection = window.getSelection();
    const newRange = document.createRange();
    newRange.setStartAfter(afterPill);
    newRange.collapse(true);
    selection?.removeAllRanges();
    selection?.addRange(newRange);

    setMenu(m => ({ ...m, visible: false }));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (menu.visible) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setMenu(m => ({ ...m, index: (m.index + 1) % filteredItems.length }));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setMenu(m => ({ ...m, index: (m.index - 1 + filteredItems.length) % filteredItems.length }));
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        const selected = filteredItems[menu.index];
        if (selected) selectItem(selected.name);
      } else if (e.key === 'Escape') {
        setMenu(m => ({ ...m, visible: false }));
      }
    }
  };

  const filteredItems = (menu.type === '@' 
    ? artboards.map((a: any) => ({ id: a.id, name: a.name, type: 'artboard' as const }))
    : assets.map((a: any) => ({ id: a.id, name: a.name, type: 'asset' as const }))
  ).filter((item: any) => item.name.toLowerCase().includes(menu.filter.toLowerCase()));

  return (
    <div 
      className="absolute bottom-10 z-20 w-[650px] -translate-x-1/2 left-1/2 transform transition-all duration-300"
      style={{ left: 'calc(50% - 150px)' }}
    >
      {menu.visible && filteredItems.length > 0 && (
        <div className="absolute bottom-full left-0 mb-3 w-64 translate-y-[-10px] rounded-2xl border border-white/[0.06] bg-[#0d0d0d]/90 p-1.5 shadow-2xl backdrop-blur-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="mb-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">
            Reference {menu.type === '@' ? 'Artboard' : 'Asset'}
          </div>
          <div className="flex flex-col gap-0.5 max-h-64 overflow-y-auto [&::-webkit-scrollbar]:hidden">
            {filteredItems.map((item: any, i: number) => (
              <button
                key={item.id}
                onClick={() => selectItem(item.name)}
                onMouseEnter={() => setMenu(m => ({ ...m, index: i }))}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-left transition-all ${
                  menu.index === i ? "bg-white/[0.08] text-white" : "text-muted-foreground hover:text-white"
                }`}
              >
                <div className={`flex h-6 w-6 items-center justify-center rounded-lg ${
                  menu.index === i ? "bg-primary/20 text-primary" : "bg-white/[0.04]"
                }`}>
                  {item.type === 'artboard' ? <Layout className="h-3.5 w-3.5" /> : <ImageIcon className="h-3.5 w-3.5" />}
                </div>
                <span className="text-xs font-medium truncate">{item.name}</span>
                {menu.index === i && <Send className="ml-auto h-3 w-3 opacity-40" />}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-[28px] border border-white/[0.06] bg-[#0d0d0d]/95 p-4 shadow-[0_16px_60px_rgba(0,0,0,0.8)] backdrop-blur-3xl transition-all focus-within:border-white/[0.12] focus-within:ring-1 focus-within:ring-white/[0.04]">
        <div className="relative w-full">
          <div
            ref={contentRef}
            contentEditable="true"
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            className="min-h-[22px] w-full bg-transparent text-sm leading-relaxed text-[#ececec] outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/30"
            data-placeholder="What are we designing for cummin today?"
          />
        </div>

        <div className="flex items-center justify-between">
          <button className="flex items-center gap-2 rounded-xl bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#ececec] transition-colors hover:bg-white/[0.08]">
            <ImageIcon className="h-4 w-4" />
            cummin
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
