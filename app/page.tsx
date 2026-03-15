import Header from "@/components/Header";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative mx-auto flex max-w-6xl flex-col items-center px-6 pt-24 pb-10 text-center">
        {/* Hero Headline — Bold uppercase like Leonardo.AI */}
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold uppercase leading-[1.1] tracking-tight text-foreground sm:text-3xl md:text-[2.75rem] lg:text-[3.25rem]">
          <span className="text-primary">Create stunning</span>{" "}
          product visuals for your{" "}
          <span className="text-primary">saas</span> and{" "}
          <span className="text-primary">mobile apps</span>{" "}
          in mins
        </h1>

        {/* Subtitle */}
        <p className="mt-5 max-w-xl font-[family-name:var(--font-space-grotesk)] text-xs leading-relaxed text-muted-foreground sm:text-sm">
          Design App Store screenshots, Product Hunt showcases, and marketing
          campaigns — no design skills needed. Just bring your app and vibe.
        </p>

        {/* CTA */}
        <div className="mt-6">
          <Button
            size="lg"
            className="h-11 rounded-full bg-primary px-8 font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-primary-foreground hover:bg-primary/80"
          >
            Join Waitlist
          </Button>
        </div>
      </section>

      {/* Showcase Section — Two large image cards like Leonardo.AI */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Card 1 */}
          <div className="group relative overflow-hidden rounded-2xl">
            <div className="flex aspect-[4/3] items-center justify-center bg-[oklch(0.12_0_0)]">
              <div className="flex flex-col items-center gap-4 text-muted-foreground">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="64"
                  height="64"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="opacity-25"
                >
                  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                  <circle cx="9" cy="9" r="2" />
                  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                </svg>
                <span className="text-xs font-medium uppercase tracking-widest opacity-40">
                  App Store Showcase
                </span>
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="group relative overflow-hidden rounded-2xl">
            <div className="flex aspect-[4/3] items-center justify-center bg-[oklch(0.12_0_0)]">
              <div className="flex flex-col items-center gap-4 text-muted-foreground">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="64"
                  height="64"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="opacity-25"
                >
                  <path d="M15 3h6v6" />
                  <path d="M10 14 21 3" />
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                </svg>
                <span className="text-xs font-medium uppercase tracking-widest opacity-40">
                  Product Hunt & Campaigns
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
