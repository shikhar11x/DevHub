import {
  ArrowUpRight,
  Check,
  Code2,
  LockKeyhole,
  Sparkles,
} from "lucide-react";

import { useAuth } from "@/features/auth/AuthContext";
import AppShell from "@/components/layout/AppShell";
import RepositoryExplorer from "@/features/repositories/RepositoryExplorer";

export default function DashboardPage() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      window.location.href = "/login";
    }
  };

  return (
    <AppShell user={user} onLogout={handleLogout}>
      <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span className="text-[10px] font-semibold tracking-[0.18em] text-emerald-400">
                GITHUB CONNECTED
              </span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Welcome back, {user.name?.split(" ")[0] || user.githubUsername}
              <span className="text-violet-400">.</span>
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Your developer intelligence workspace is ready. Explore your
              repositories and discover what is happening inside your codebase.
            </p>
          </div>

          <a
            href={user.profileUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 w-fit items-center gap-2 rounded-lg border border-border bg-[#141720] px-4 text-xs font-medium text-foreground transition hover:border-violet-500/40 hover:bg-[#191D28]"
          >
            <Code2 size={15} />
            View GitHub profile
            <ArrowUpRight size={14} className="text-muted-foreground" />
          </a>
        </section>

        <section className="relative mb-8 overflow-hidden rounded-2xl border border-violet-500/20 bg-[#11131D]">
          <div className="pointer-events-none absolute -right-24 -top-36 h-80 w-80 rounded-full bg-violet-600/10 blur-[100px]" />

          <div className="relative flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5">
                <Sparkles size={13} className="text-violet-300" />
                <span className="text-[10px] font-semibold tracking-[0.12em] text-violet-200">
                  THE INTELLIGENCE LAYER FOR GITHUB
                </span>
              </div>

              <h2 className="text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl">
                Understand your code.
                <br />
                <span className="text-violet-300">
                  Not just your commits.
                </span>
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
                Explore repositories today. Analyze architecture, dependencies,
                code quality and security as DevHub evolves.
              </p>
            </div>

            <div className="hidden shrink-0 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/[0.06] p-7 sm:flex">
              <Code2
                size={48}
                strokeWidth={1.2}
                className="text-violet-300"
              />
            </div>
          </div>
        </section>

        <section className="mb-8 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs font-semibold text-foreground">
                Connected account
              </p>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/[0.08] px-2.5 py-1 text-[10px] font-medium text-emerald-400">
                <Check size={11} />
                Active
              </span>
            </div>

            <div className="flex items-center gap-4">
              <img
                src={user.avatarUrl}
                alt={user.githubUsername}
                className="h-12 w-12 rounded-xl border border-border object-cover"
              />

              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-foreground">
                  {user.name || user.githubUsername}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  @{user.githubUsername}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-[11px] text-muted-foreground">
              <LockKeyhole size={13} className="text-emerald-400" />
              Authenticated securely through GitHub OAuth
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <p className="mb-4 text-xs font-semibold text-foreground">
              Workspace status
            </p>

            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                <Check size={15} />
              </div>

              <div>
                <p className="text-xs font-medium text-foreground">
                  GitHub account connected
                </p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  OAuth authentication successful
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/10 text-violet-300">
                <Code2 size={15} />
              </div>

              <div>
                <p className="text-xs font-medium text-foreground">
                  Repository integration
                </p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  Connected to GitHub API
                </p>
              </div>
            </div>
          </div>
        </section>

        <RepositoryExplorer />

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-5 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>Built for developers who want to understand their code better.</p>
          <p className="font-medium tracking-wide">
            UNDERSTAND <span className="text-violet-400">·</span> ANALYZE{" "}
            <span className="text-violet-400">·</span> IMPROVE
          </p>
        </div>
      </div>
    </AppShell>
  );
}