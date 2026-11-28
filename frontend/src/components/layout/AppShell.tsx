import type { ReactNode } from "react";
import type { AuthUser } from "@/features/auth/AuthContext";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

interface AppShellProps {
  user: AuthUser;
  onLogout: () => void;
  children: ReactNode;
}

export default function AppShell({
  user,
  onLogout,
  children,
}: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar user={user} onLogout={onLogout} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar user={user} />

        <main className="w-full flex-1">{children}</main>

        <footer className="border-t border-border px-5 py-4 sm:px-8">
          <div className="flex flex-col gap-1 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>DevHub · Understand. Analyze. Improve.</span>
            <span>GitHub intelligence workspace</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
