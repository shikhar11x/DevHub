import { ChevronRight, Code2, Command } from "lucide-react";
import type { AuthUser } from "@/features/auth/AuthContext";

interface TopbarProps {
  user: AuthUser;
}

export default function Topbar({ user }: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-border bg-[#0B0D13]/95 px-5 backdrop-blur-xl sm:px-8">
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">Workspace</span>
        <ChevronRight size={14} className="text-muted-foreground/50" />
        <span className="font-medium text-foreground">Overview</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-lg border border-border bg-[#12151D] px-3 py-2 text-xs text-muted-foreground sm:flex">
          <Command size={13} />
          <span>Developer workspace</span>
        </div>

        <a
          href={user.profileUrl}
          target="_blank"
          rel="noreferrer"
          title="Open GitHub profile"
          className="flex h-9 items-center gap-2 rounded-lg border border-border bg-[#12151D] px-3 text-xs text-muted-foreground transition-colors hover:border-violet-500/40 hover:text-foreground"
        >
          <Code2 size={15} />
          <span className="hidden sm:inline">GitHub</span>
        </a>

        <a
          href={user.profileUrl}
          target="_blank"
          rel="noreferrer"
          title={`GitHub profile: ${user.githubUsername}`}
          className="rounded-full outline-none ring-offset-2 ring-offset-background transition hover:ring-2 hover:ring-violet-500/60"
        >
          <img
            src={user.avatarUrl}
            alt={user.githubUsername}
            className="h-9 w-9 rounded-full border border-border object-cover"
          />
        </a>
      </div>
    </header>
  );
}
