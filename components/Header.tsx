"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.06] bg-background/60 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        {/* Left — Brand */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
            cummin
          </span>
        </Link>

        {/* Center — Nav Links */}
        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="#about"
            className="font-[family-name:var(--font-space-grotesk)] text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
          >
            About
          </Link>
          <Link
            href="#manifesto"
            className="font-[family-name:var(--font-space-grotesk)] text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
          >
            Manifesto
          </Link>
          <Link
            href="#contact"
            className="font-[family-name:var(--font-space-grotesk)] text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
          >
            Contact
          </Link>
        </nav>

        {/* Right — Actions */}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="h-9 rounded-full border-white/20 bg-transparent px-5 font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-foreground hover:border-white/40 hover:bg-white/5"
          >
            Vision
          </Button>
          <Button
            className="h-9 rounded-full bg-foreground px-5 font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-background hover:bg-foreground/90"
          >
            Join Waitlist
          </Button>
        </div>
      </div>
    </header>
  );
}
