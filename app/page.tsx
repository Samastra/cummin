import Header from "@/components/Header";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <Header />

      {/* Hero Section */}
      <main className="relative mx-auto flex max-w-7xl flex-col items-center px-6 pt-32 pb-20 text-center">
        {/* Decorative glow */}
        <div className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2">
          <div className="h-[500px] w-[800px] rounded-full bg-primary/10 blur-[120px]" />
        </div>

        {/* Hero Text */}
        <div className="relative z-10 flex max-w-4xl flex-col items-center gap-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/50 px-4 py-1.5 text-xs text-muted-foreground backdrop-blur-sm">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            Coming Soon — Join the Waitlist
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
            Create stunning product visuals for your{" "}
            <span className="text-primary">saas</span> and{" "}
            <span className="text-primary">mobile apps</span> in mins
          </h1>

          <p className="max-w-2xl text-base text-muted-foreground sm:text-lg md:text-xl">
            Design App Store screenshots, Product Hunt showcases, and marketing
            campaigns — no design skills needed. Just bring your app and vibe.
          </p>

          <div className="flex items-center gap-4 pt-4">
            <Button size="lg" className="rounded-full px-8 text-base">
              Join Waitlist
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="rounded-full px-8 text-base"
            >
              Learn More
            </Button>
          </div>
        </div>

        {/* Showcase Section — Placeholder Image Cards */}
        <div className="relative z-10 mt-20 grid w-full max-w-6xl grid-cols-1 gap-6 md:grid-cols-2">
          {/* Card 1 */}
          <div className="group relative overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5">
            <div className="flex aspect-[4/3] items-center justify-center bg-muted/50">
              <div className="flex flex-col items-center gap-3 text-muted-foreground">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="48"
                  height="48"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="opacity-40"
                >
                  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                  <circle cx="9" cy="9" r="2" />
                  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                </svg>
                <span className="text-sm">App Store Showcase</span>
              </div>
            </div>
            <div className="p-5">
              <h3 className="text-lg font-semibold text-card-foreground">
                App Store Screenshots
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Generate perfectly sized, beautiful screenshots for iOS & Android
                app stores.
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="group relative overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5">
            <div className="flex aspect-[4/3] items-center justify-center bg-muted/50">
              <div className="flex flex-col items-center gap-3 text-muted-foreground">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="48"
                  height="48"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="opacity-40"
                >
                  <path d="M15 3h6v6" />
                  <path d="M10 14 21 3" />
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                </svg>
                <span className="text-sm">Product Hunt & Campaigns</span>
              </div>
            </div>
            <div className="p-5">
              <h3 className="text-lg font-semibold text-card-foreground">
                Marketing Visuals
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Create Product Hunt banners, social media assets, and campaign
                visuals in minutes.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
