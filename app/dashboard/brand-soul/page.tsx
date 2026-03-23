"use client";

import { useBrandSoul } from "@/components/dashboard/BrandSoulProvider";
import { Plus, Rocket, Shield, Sparkles, Upload, Trash2, X, Hash } from "lucide-react";
import { useState, useRef } from "react";
import DnaQuestionnaire from "@/components/dashboard/DnaQuestionnaire";

export default function BrandSoulPage() {
  const { 
    activeBusiness, 
    businesses, 
    setActiveBusinessId, 
    updateBusinessDna,
    deleteBusiness,
    updateLogos,
    addColor,
    updateColor,
    deleteColor,
    addTypography,
    updateTypography,
    deleteTypography,
    addBusiness
  } = useBrandSoul();
  
  const [isQuestionnaireOpen, setIsQuestionnaireOpen] = useState(false);
  const [isAddBusinessModalOpen, setIsAddBusinessModalOpen] = useState(false);
  const [newBizName, setNewBizName] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingLogoType, setUploadingLogoType] = useState<'primary' | 'secondary' | 'mark' | null>(null);

  if (!activeBusiness) {
    return (
       <div className="flex h-[80vh] flex-col items-center justify-center p-8 text-center">
          <div className="mb-6 rounded-full bg-white/[0.03] p-6 border border-white/[0.06]">
            <Rocket className="h-12 w-12 text-muted-foreground/20" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">No Business Selected</h2>
          <p className="mt-2 text-muted-foreground">Create your first business profile to start building your Brand Soul.</p>
          <button 
            onClick={() => addBusiness("New Startup")}
            className="mt-6 flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white transition-all hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Create Business
          </button>
       </div>
    );
  }

  const handleLogoClick = (type: 'primary' | 'secondary' | 'mark') => {
    setUploadingLogoType(type);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && uploadingLogoType) {
      const url = URL.createObjectURL(file);
      updateLogos(activeBusiness.id, { [uploadingLogoType]: url });
    }
  };

  return (
    <div className="flex flex-col px-8 pt-8 pb-12 font-[family-name:var(--font-space-grotesk)]">
      {/* Header & Switcher */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex-1 max-w-xl group">
          <input 
            value={activeBusiness.name}
            onChange={(e) => updateBusinessDna(activeBusiness.id, { name: e.target.value })}
            className="w-full bg-transparent text-3xl font-bold tracking-tight text-foreground outline-none border-b border-transparent hover:border-white/10 focus:border-primary/50 transition-all"
            placeholder="Business Name"
          />
          <div className="flex items-center gap-4 mt-1">
            <p className="text-muted-foreground text-sm">
              Manage your brand identity and vision.
            </p>
            <button 
              onClick={() => {
                if (confirm("Are you sure you want to delete this business?")) {
                  deleteBusiness(activeBusiness.id);
                }
              }}
              className="opacity-0 group-hover:opacity-100 transition-opacity text-xs font-bold text-red-500/50 hover:text-red-500 flex items-center gap-1"
            >
              <Trash2 className="h-3 w-3" />
              Delete Company
            </button>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
           <select 
            value={activeBusiness.id}
            onChange={(e) => setActiveBusinessId(e.target.value)}
            className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-sm font-medium text-foreground outline-none transition-colors hover:bg-white/[0.06] focus:border-primary/50"
          >
            {businesses.map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <button 
            onClick={() => setIsAddBusinessModalOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="relative overflow-hidden rounded-[32px] border border-white/[0.06] bg-gradient-to-br from-blue-600/10 via-transparent to-transparent p-8">
            <div className="relative z-10">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/20 text-primary">
                <Rocket className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Draft your Brand Soul</h2>
              <p className="mt-2 max-w-md text-muted-foreground leading-relaxed text-sm">
                Our AI needs to understand your vision, audience, and features to build a unique soul for your business.
              </p>
              <button 
                onClick={() => setIsQuestionnaireOpen(true)}
                className="mt-6 flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white transition-all hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98]"
              >
                <Sparkles className="h-4 w-4" />
                Start Questionnaire
              </button>
            </div>
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/5 blur-[100px]" />
          </div>

          <div className="rounded-[32px] border border-white/[0.06] bg-white/[0.01] p-8">
             <div className="mb-6 flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted-foreground/50">
               <Shield className="h-4 w-4" />
               Brand Soul Description
             </div>
             
             <textarea 
                value={activeBusiness.soulText || ""}
                onChange={(e) => updateBusinessDna(activeBusiness.id, { soulText: e.target.value })}
                placeholder="Complete the questionnaire or type your brand soul here..."
                className="w-full min-h-[400px] bg-transparent text-lg leading-relaxed text-foreground/90 outline-none resize-none placeholder:italic placeholder:text-muted-foreground/30 scrollbar-hide"
             />
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-6">
           {/* Logos */}
           <div className="rounded-[32px] border border-white/[0.06] bg-white/[0.02] p-6">
              <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-muted-foreground/50">Brand Logos</h3>
              <div className="flex flex-col gap-4">
                 <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                 />
                 
                 {(['primary', 'secondary', 'mark'] as const).map((type) => (
                   <div key={type} className="group relative">
                     <button 
                      onClick={() => handleLogoClick(type)}
                      className="w-full flex items-center gap-4 rounded-2xl border border-white/[0.04] bg-white/[0.02] p-4 text-left transition-all hover:border-white/10 hover:bg-white/[0.04]"
                     >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] border border-dashed border-white/10 overflow-hidden">
                          {activeBusiness.logos[type] ? (
                            <img src={activeBusiness.logos[type]!} alt={type} className="h-full w-full object-contain" />
                          ) : (
                            <Upload className="h-4 w-4 text-muted-foreground/20 group-hover:text-primary transition-colors" />
                          )}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-foreground capitalize">{type} Logo</span>
                          <span className="text-[10px] text-muted-foreground uppercase tracking-tight">Click to upload</span>
                        </div>
                     </button>
                     {activeBusiness.logos[type] && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            updateLogos(activeBusiness.id, { [type]: null });
                          }}
                          className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-red-500/10 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white"
                        >
                           <Trash2 className="h-3 w-3" />
                        </button>
                     )}
                   </div>
                 ))}
              </div>
           </div>

           {/* Palette */}
           <div className="rounded-[32px] border border-white/[0.06] bg-white/[0.02] p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground/50">Color Palette</h3>
                <button 
                  onClick={() => addColor(activeBusiness.id)}
                  className="text-muted-foreground/40 hover:text-primary transition-colors"
                >
                   <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-4">
                 {activeBusiness.colors.map((c) => (
                   <div key={c.id} className="group relative flex flex-col items-center gap-2">
                      <div 
                        className="h-12 w-12 rounded-2xl border border-white/10 shadow-lg transition-transform group-hover:scale-105" 
                        style={{ backgroundColor: c.value }}
                      />
                      <div className="flex items-center gap-1 rounded-lg border border-white/[0.04] bg-white/[0.02] px-2 py-1 transition-colors hover:bg-white/[0.06]">
                         <Hash className="h-2.5 w-2.5 text-muted-foreground/40" />
                         <input 
                            value={c.value.replace('#', '')}
                            onChange={(e) => updateColor(activeBusiness.id, c.id, `#${e.target.value}`)}
                            className="w-12 bg-transparent text-[10px] font-bold text-foreground outline-none uppercase tracking-tighter"
                            maxLength={6}
                         />
                      </div>
                      <button 
                        onClick={() => deleteColor(activeBusiness.id, c.id)}
                        className="absolute -top-1 -right-1 z-30 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110 shadow-xl"
                      >
                         <X className="h-2.5 w-2.5" />
                      </button>
                   </div>
                 ))}
                 <button 
                  onClick={() => addColor(activeBusiness.id)}
                  className="flex h-12 w-12 items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] text-muted-foreground/40 transition-colors hover:bg-white/[0.04] hover:text-foreground hover:border-white/20"
                 >
                    <Plus className="h-5 w-5" />
                 </button>
              </div>
           </div>

           {/* Typography */}
           <div className="rounded-[32px] border border-white/[0.06] bg-white/[0.02] p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground/50">Typography</h3>
                <button 
                  onClick={() => addTypography(activeBusiness.id)}
                  className="text-muted-foreground/40 hover:text-primary transition-colors"
                >
                   <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex flex-col gap-4">
                 {activeBusiness.typography.map((t) => (
                   <div key={t.id} className="group relative flex flex-col border-b border-white/[0.04] pb-3 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between mb-1">
                        <input 
                          value={t.label}
                          onChange={(e) => {
                            const newTypography = activeBusiness.typography.map(item => item.id === t.id ? { ...item, label: e.target.value } : item);
                            updateBusinessDna(activeBusiness.id, { typography: newTypography });
                          }}
                          className="bg-transparent text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest outline-none hover:text-muted-foreground focus:text-primary transition-colors"
                        />
                        <button 
                          onClick={() => deleteTypography(activeBusiness.id, t.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500/40 hover:text-red-500"
                        >
                           <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                      <input 
                        value={t.font}
                        onChange={(e) => updateTypography(activeBusiness.id, t.id, e.target.value)}
                        className="bg-transparent text-sm font-medium text-foreground outline-none border-b border-transparent focus:border-primary/30 py-0.5"
                        placeholder="Font Name..."
                      />
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>

      {isQuestionnaireOpen && (
        <DnaQuestionnaire onClose={() => setIsQuestionnaireOpen(false)} />
      )}

      {/* Add Business Modal */}
      {isAddBusinessModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="w-full max-w-sm rounded-[32px] border border-white/[0.08] bg-[#0d0d0d] p-8 shadow-2xl animate-in zoom-in-95 duration-200">
              <h3 className="text-xl font-bold text-foreground">Add New Company</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Enter the name of your startup or product to create a new Brand Soul profile.
              </p>
              <input 
                autoFocus
                placeholder="Business Name..."
                value={newBizName}
                onChange={(e) => setNewBizName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (newBizName) {
                      addBusiness(newBizName);
                      setNewBizName("");
                      setIsAddBusinessModalOpen(false);
                    }
                  }
                }}
                className="mt-6 w-full rounded-2xl border border-white/[0.06] bg-white/[0.03] px-5 py-3.5 text-sm font-medium text-foreground outline-none focus:border-primary/50"
              />
              <div className="mt-8 flex gap-3">
                 <button 
                  onClick={() => setIsAddBusinessModalOpen(false)}
                  className="flex-1 rounded-xl border border-white/[0.06] bg-white/[0.02] py-3 text-sm font-bold text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
                 >
                   Cancel
                 </button>
                 <button 
                  onClick={() => {
                    if (newBizName) {
                      addBusiness(newBizName);
                      setNewBizName("");
                      setIsAddBusinessModalOpen(false);
                    }
                  }}
                  className="flex-1 rounded-xl bg-primary py-3 text-sm font-bold text-white transition-all hover:bg-primary/90"
                 >
                   Create
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
