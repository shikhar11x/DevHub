
import { useAuth } from "@/features/auth/AuthContext";
import { Button } from "@/components/ui/button";
import { Code2, LogOut, ArrowUpRight } from "lucide-react";

export default function DashboardPage() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex h-16 items-center justify-between border-b border-border px-6 lg:px-10">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="DevHub" className="h-8 w-8 object-contain" />
          <span className="text-lg font-semibold tracking-tight">DevHub</span>
        </div>

        <div className="flex items-center gap-4">
          <img
            src={user.avatarUrl}
            alt={user.githubUsername}
            className="h-8 w-8 rounded-full border border-border"
          />
          <span className="hidden text-sm text-muted-foreground sm:block">
            {user.githubUsername}
          </span>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
        <div className="mb-10">
          <p className="mb-2 text-sm font-medium text-primary">
            DEVELOPER WORKSPACE
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Welcome back, {user.name || user.githubUsername}.
          </h1>
          <p className="mt-2 text-muted-foreground">
            Your GitHub intelligence workspace starts here.
          </p>
        </div>

        <section className="grid gap-5 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="mb-5 flex items-center justify-between">
              <Code2 className="h-6 w-6 text-primary" />
              <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                Connected
              </span>
            </div>
            <h2 className="text-lg font-semibold">GitHub Account</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {user.githubUsername}
            </p>
            <a
              href={user.profileUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm text-primary hover:underline"
            >
              View GitHub profile <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold">Repository Intelligence</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Your repository analysis tools will appear here.
            </p>
            <p className="mt-6 text-xs text-muted-foreground">
              Repository integration is the next development milestone.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
