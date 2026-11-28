import { GitBranch, ShieldCheck, Sparkles } from "lucide-react";
import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="flex h-16 items-center border-b border-border px-6 lg:px-12">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Sparkles size={20} />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            DevHub<span className="text-primary">.</span>
          </span>
        </div>
      </header>

      <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
        <section className="flex items-center justify-center px-6 py-16">
          <Outlet />
        </section>

        <aside className="relative hidden flex-col justify-between overflow-hidden border-l border-border bg-surface p-12 lg:flex">
          <div className="absolute -right-40 -top-40 size-96 rounded-full bg-primary/10 blur-[100px]" />

          <div className="relative mt-12 max-w-lg">
            <div className="mb-6 flex size-12 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
              <GitBranch size={25} />
            </div>

            <h2 className="text-4xl font-semibold leading-tight tracking-tight">
              Your codebase has a story.
              <span className="block text-primary">
                Let's understand it.
              </span>
            </h2>

            <p className="mt-5 text-base leading-7 text-muted-foreground">
              Connect your GitHub repositories and turn complex codebases
              into clear, actionable technical intelligence.
            </p>
          </div>

          <div className="relative space-y-4">
            {[
              "Understand project architecture",
              "Discover dependencies and risks",
              "Improve codebase quality",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-muted-foreground">
                <ShieldCheck size={17} className="text-primary" />
                {item}
              </div>
            ))}

            <p className="pt-8 text-xs text-muted-foreground">
              UNDERSTAND · ANALYZE · IMPROVE
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
