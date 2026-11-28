import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Boxes,
  Check,
  Code2,
  FolderGit2,
  GitBranch,
  LockKeyhole,
  SearchCode,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import { useAuth } from "@/features/auth/AuthContext";
import AppShell from "@/components/layout/AppShell";

const capabilities = [
  {
    icon: SearchCode,
    title: "Repository Analysis",
    description:
      "Understand project structure, technologies, architecture and code quality.",
    tag: "ANALYSIS",
  },
  {
    icon: Boxes,
    title: "Codebase Intelligence",
    description:
      "Explore folders, dependencies, modules and how your code connects.",
    tag: "EXPLORATION",
  },
  {
    icon: Bot,
    title: "AI Code Assistant",
    description:
      "Ask questions about your codebase and get context-aware explanations.",
    tag: "AI POWERED",
  },
  {
    icon: ShieldCheck,
    title: "Security Insights",
    description:
      "Identify dependency risks, vulnerable packages and configuration issues.",
    tag: "SECURITY",
  },
];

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
              Your code tells a story. Let's understand what's happening inside
              your repositories.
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
          <div className="pointer-events-none absolute -bottom-36 right-1/3 h-64 w-64 rounded-full bg-blue-500/[0.07] blur-[90px]" />

          <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_300px] lg:items-center lg:p-10">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5">
                <Sparkles size={13} className="text-violet-300" />
                <span className="text-[10px] font-semibold tracking-[0.12em] text-violet-200">
                  YOUR DEVELOPER INTELLIGENCE LAYER
                </span>
              </div>

              <h2 className="max-w-2xl text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl lg:text-[34px]">
                Go beyond your code.
                <br />
                <span className="text-violet-300">
                  Understand your entire codebase.
                </span>
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-6 text-slate-400">
                DevHub transforms your GitHub repositories into meaningful
                technical insights — from architecture and dependencies to
                security and code quality.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <div className="inline-flex h-10 items-center gap-2 rounded-lg bg-violet-600 px-4 text-xs font-semibold text-white shadow-lg shadow-violet-950/30">
                  <GitBranch size={15} />
                  Repository integration
                  <span className="rounded bg-white/15 px-1.5 py-0.5 text-[9px]">
                    NEXT
                  </span>
                </div>
                <span className="text-[11px] text-slate-500">
                  Your workspace is ready for the next step.
                </span>
              </div>
            </div>

            <div className="hidden lg:flex lg:justify-center">
              <div className="relative flex h-52 w-52 items-center justify-center rounded-full border border-violet-400/15 bg-violet-500/[0.035]">
                <div className="absolute inset-4 rounded-full border border-dashed border-violet-400/20" />
                <div className="absolute inset-9 rounded-full border border-violet-400/15" />
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-violet-400/30 bg-[#1A1830] shadow-xl shadow-violet-950/40">
                  <Code2
                    size={38}
                    className="text-violet-300"
                    strokeWidth={1.4}
                  />
                </div>
                <div className="absolute right-8 top-8 flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-[#191C27]">
                  <Terminal size={16} className="text-blue-300" />
                </div>
                <div className="absolute bottom-7 left-7 flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-[#191C27]">
                  <GitBranch size={16} className="text-violet-300" />
                </div>
                <div className="absolute bottom-8 right-7 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />
              </div>
            </div>
          </div>
        </section>

        <section className="mb-10 grid gap-4 lg:grid-cols-[1fr_1.3fr]">
          <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between">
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
                className="h-14 w-14 rounded-xl border border-border object-cover"
              />
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-foreground">
                  {user.name || user.githubUsername}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  @{user.githubUsername}
                </p>
                <a
                  href={user.profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-violet-400 hover:text-violet-300"
                >
                  github.com/{user.githubUsername}
                  <ArrowUpRight size={12} />
                </a>
              </div>
            </div>

            <div className="mt-5 border-t border-border pt-4">
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                <LockKeyhole size={13} className="text-emerald-400" />
                Authenticated securely through GitHub OAuth
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs font-semibold text-foreground">
                Workspace setup
              </p>
              <span className="text-[10px] font-medium text-violet-400">
                1 / 2 COMPLETE
              </span>
            </div>

            <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-[#252936]">
              <div className="h-full w-1/2 rounded-full bg-violet-500" />
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                  <Check size={14} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-foreground">
                    Connect GitHub account
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    Your account is successfully connected
                  </p>
                </div>
                <span className="text-[10px] text-emerald-400">Done</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted-foreground">
                  <FolderGit2 size={14} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-foreground">
                    Sync your repositories
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    Repository integration is our next milestone
                  </p>
                </div>
                <span className="text-[10px] text-muted-foreground">
                  Pending
                </span>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.17em] text-violet-400">
                DEVHUB CAPABILITIES
              </p>
              <h2 className="mt-2 text-lg font-semibold tracking-tight text-foreground">
                Everything your codebase needs
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                One workspace. Complete repository intelligence.
              </p>
            </div>
            <span className="hidden text-[10px] text-muted-foreground sm:block">
              FEATURES IN DEVELOPMENT
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {capabilities.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="group rounded-xl border border-border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-500/30 hover:bg-[#151823]"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-violet-500/15 bg-violet-500/[0.08] text-violet-300 transition-colors group-hover:bg-violet-500/15">
                      <Icon size={19} strokeWidth={1.7} />
                    </div>
                    <span className="text-[9px] font-semibold tracking-wider text-muted-foreground/65">
                      {item.tag}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 min-h-[60px] text-xs leading-5 text-muted-foreground">
                    {item.description}
                  </p>

                  <div className="mt-4 flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground/70">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400/80" />
                    Coming in upcoming phases
                    <ArrowRight
                      size={12}
                      className="ml-auto opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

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
