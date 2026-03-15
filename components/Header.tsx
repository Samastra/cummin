"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        {/* Left — Brand */}
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tight text-foreground">
            cummin
          </span>
        </Link>

        {/* Center — Nav Links */}
        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="#about"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            About
          </Link>
          <Link
            href="#manifesto"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Manifesto
          </Link>
          <Link
            href="#contact"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Contact
          </Link>
        </nav>

        {/* Right — Actions */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
            Vision
          </Button>
          <Button size="sm" className="rounded-full px-5">
            Join Waitlist
          </Button>
        </div>
      </div>
    </header>
  );
}
