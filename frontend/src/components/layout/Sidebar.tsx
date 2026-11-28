import {
  Activity,
  Bot,
  Boxes,
  ChevronDown,
  FileBarChart,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  SearchCode,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import type { AuthUser } from "@/features/auth/AuthContext";

interface SidebarProps {
  user: AuthUser;
  onLogout: () => void;
}

const navigation = [
  {
    label: "WORKSPACE",
    items: [
      { name: "Overview", icon: LayoutDashboard, active: true },
      { name: "Repositories", icon: FolderGit2, upcoming: true },
      { name: "Repository Analyzer", icon: SearchCode, upcoming: true },
      { name: "Codebase Explorer", icon: Boxes, upcoming: true },
    ],
  },
  {
    label: "INTELLIGENCE",
    items: [
      { name: "AI Code Chat", icon: Bot, upcoming: true },
      { name: "Security & Dependencies", icon: ShieldCheck, upcoming: true },
      { name: "Activity Analytics", icon: Activity, upcoming: true },
      { name: "Reports", icon: FileBarChart, upcoming: true },
    ],
  },
];

export default function Sidebar({ user, onLogout }: SidebarProps) {
  return (
    <aside className="hidden border-r border-border bg-[#0D0F15] md:flex md:w-[252px] md:shrink-0 md:flex-col">
      <div className="flex h-[72px] items-center gap-3 border-b border-border px-6">
        <img src="/logo.png" alt="DevHub" className="h-9 w-9 object-contain" />
        <div>
          <p className="text-[17px] font-semibold tracking-tight text-foreground">
            DevHub
          </p>
          <p className="text-[9px] font-medium tracking-[0.2em] text-muted-foreground">
            DEVELOPER INTELLIGENCE
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-6">
        {navigation.map((group) => (
          <div key={group.label} className="mb-7">
            <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.16em] text-muted-foreground/70">
              {group.label}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.name}
                    title={item.upcoming ? "Coming soon" : item.name}
                    className={`flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] transition-colors ${
                      item.active
                        ? "border border-violet-500/15 bg-violet-500/10 font-medium text-violet-300"
                        : "cursor-not-allowed text-muted-foreground/65"
                    }`}
                  >
                    <Icon size={17} strokeWidth={1.8} />
                    <span className="flex-1">{item.name}</span>
                    {item.active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                    )}
                    {item.upcoming && (
                      <span className="text-[9px] font-medium text-muted-foreground/50">
                        SOON
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-border p-3">
        <div className="mb-2 flex items-center gap-2 rounded-lg px-3 py-2 text-muted-foreground">
          <Settings2 size={16} />
          <span className="text-xs">Settings</span>
          <span className="ml-auto text-[9px] text-muted-foreground/50">SOON</span>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-[#141720] p-3">
          <img
            src={user.avatarUrl}
            alt={user.githubUsername}
            className="h-9 w-9 rounded-lg border border-border object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-foreground">
              {user.name || user.githubUsername}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              @{user.githubUsername}
            </p>
          </div>
          <ChevronDown size={14} className="text-muted-foreground" />
        </div>

        <button
          onClick={onLogout}
          className="mt-2 flex h-9 w-full items-center gap-3 rounded-lg px-3 text-xs text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={15} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
