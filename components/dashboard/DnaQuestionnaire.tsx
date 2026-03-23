"use client";

import { useBrandSoul } from "@/components/dashboard/BrandSoulProvider";
import { ChevronLeft, ChevronRight, X, Sparkles, Loader2 } from "lucide-react";
import { useState } from "react";

const QUESTIONS = [
  {
    id: "purpose",
    title: "1. The Big Picture",
    question: "What is the core purpose of your business?",
    placeholder: "e.g. A design environment for software product visuals...",
    description: "In 1-2 sentences, what does this app do?"
  },
  {
    id: "problem",
    title: "1.2 Problem & Value",
    question: "What specific problem does this solve?",
    placeholder: "e.g. People don't need to be designers to create visuals...",
    description: "Why would someone use this instead of something else?"
  },
  {
    id: "audience",
    title: "1.3 Target Audience",
    question: "Who is the target audience for this application?",
    placeholder: "e.g. Software devs who are not design geeks...",
    description: "Define the primary users of your product."
  },
  {
    id: "features",
    title: "2. Features & Functionality",
    question: "What are the 3-5 absolute core features?",
    placeholder: "e.g. Taking app assets, creating artboards with visuals, AI captions...",
    description: "The MVP (Minimum Viable Product) features."
  },
  {
    id: "niceToHave",
    title: "2.2 Nice-to-have Features",
    question: "Are there any future ideas you want to keep in mind?",
    placeholder: "e.g. Logo generation, mascots, AI-generated assets...",
    description: "Features for future iterations."
  },
  {
    id: "vibe",
    title: "3. Technology & Design",
    question: "What is the overall vibe or design aesthetic?",
    placeholder: "e.g. Dark mode heavy, blue primary, icon heavy, micro-interactions...",
    description: "Describe the visual personality of your brand."
  },
  {
    id: "techStack",
    title: "3.2 Technology Stack",
    question: "Do you know what else we will be adding to the tech stack?",
    placeholder: "e.g. Next.js, Tailwind, Supabase or Convex...",
    description: "Frameworks, databases, or authentication services."
  },
  {
    id: "inspiration",
    title: "4. Inspiration",
    question: "Are there any existing apps or websites that inspire you?",
    placeholder: "e.g. Linear, Vercel, Framer...",
    description: "Either in how they work or how they look."
  },
  {
    id: "lore",
    title: "4.2 Lore & Name",
    question: "Is there a specific story or reason behind the name?",
    placeholder: "e.g. It just sounded cool off the top of my head...",
    description: "Help us understand the origin of your business name."
  }
];

export default function DnaQuestionnaire({ onClose }: { onClose: () => void }) {
  const { activeBusiness, updateBusinessDna } = useBrandSoul();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isGenerating, setIsGenerating] = useState(false);

  const currentQ = QUESTIONS[step];

  const handleNext = () => {
    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      handleFinalize();
    }
  };

  const handlePrev = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleFinalize = () => {
    setIsGenerating(true);
    
    // Simulate AI Work
    setTimeout(() => {
      const generatedSoul = `MISSION: ${answers.purpose || "To empower users with professional design capabilities."}\n\n` +
        `CORE VALUE: ${answers.problem || "Universal accessibility to high-end design."}\n\n` +
        `TONE: ${answers.vibe || "Professional, modern, and efficient."}\n\n` +
        `TARGET: Directed specifically at ${answers.audience || "forward-thinking creators"}.\n\n` +
        `Informed by ${answers.inspiration || "modern design standards"}, your brand lives at the intersection of ${answers.techStack || "cutting-edge technology"} and user-centric simplicity.`;

      if (activeBusiness) {
        updateBusinessDna(activeBusiness.id, {
          vision: answers as any,
          soulText: generatedSoul
        });
      }
      setIsGenerating(false);
      onClose();
    }, 3500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-[40px] border border-white/[0.08] bg-[#0d0d0d] p-1 shadow-[0_32px_80px_rgba(0,0,0,0.9)] animate-in fade-in zoom-in-95 duration-300">
        
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 h-1 bg-primary/20 w-full">
           <div 
            className="h-full bg-primary transition-all duration-500 ease-out" 
            style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
           />
        </div>

        <div className="p-8">
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 text-muted-foreground/40 hover:text-foreground transition-colors"
          >
            <X className="h-6 w-6" />
          </button>

          {isGenerating ? (
            <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in duration-500">
              <div className="relative mb-8">
                 <Loader2 className="h-16 w-16 text-primary animate-spin opacity-20" />
                 <Sparkles className="absolute inset-0 h-16 w-16 text-primary animate-pulse" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Building your Brand Soul...</h2>
              <p className="mt-3 text-muted-foreground max-w-xs leading-relaxed">
                Our AI is distilling your vision into a unique mission, tone, and strategic core.
              </p>
            </div>
          ) : (
            <div className="flex flex-col animate-in slide-in-from-right-10 duration-500">
               <div className="mb-8">
                  <span className="text-xs font-bold uppercase tracking-widest text-primary/60">{currentQ.title}</span>
                  <p className="mt-1 text-sm text-muted-foreground/60">{currentQ.description}</p>
               </div>
               
               <h3 className="text-2xl font-bold text-foreground leading-tight mb-8">
                {currentQ.question}
               </h3>

               <textarea 
                  autoFocus
                  value={answers[currentQ.id] || ""}
                  onChange={(e) => setAnswers(prev => ({ ...prev, [currentQ.id]: e.target.value }))}
                  placeholder={currentQ.placeholder}
                  className="min-h-[160px] w-full resize-none rounded-3xl border border-white/[0.06] bg-white/[0.03] p-6 text-lg text-foreground outline-none transition-all placeholder:text-muted-foreground/20 focus:border-primary/50 focus:bg-white/[0.05]"
               />

               <div className="mt-10 flex items-center justify-between">
                  <button 
                    onClick={handlePrev}
                    disabled={step === 0}
                    className="flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground disabled:opacity-0"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>

                  <div className="flex gap-2 text-[10px] font-bold text-muted-foreground/20">
                    {QUESTIONS.map((_, i) => (
                      <div key={i} className={`h-1.5 w-1.5 rounded-full ${i === step ? "bg-primary w-4 transition-all" : "bg-white/10"}`} />
                    ))}
                  </div>

                  <button 
                    onClick={handleNext}
                    className="flex items-center gap-2 rounded-2xl bg-white px-8 py-3.5 text-sm font-bold text-black transition-all hover:bg-white/90 active:scale-95"
                  >
                    {step === QUESTIONS.length - 1 ? "Build Soul" : "Next Step"}
                    <ChevronRight className="h-4 w-4" />
                  </button>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
