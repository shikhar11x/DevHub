import { GitBranch, ArrowUpRight, ShieldCheck } from "lucide-react";
import { useState } from "react";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);

  const handleGitHubLogin = () => {
    setLoading(true);
    window.location.assign(
      `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/auth/github`
    );
  };

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground">
        <span className="size-2 rounded-full bg-success" />
        Your developer intelligence starts here
      </div>

      <h1 className="text-3xl font-semibold tracking-tight">
        Welcome to DevHub
      </h1>

      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Connect your GitHub account to understand, analyze and improve
        your repositories.
      </p>

      <button
        onClick={handleGitHubLogin}
        disabled={loading}
        className="mt-9 flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-foreground px-5 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-60"
      >
        <GitBranch size={20} />
        {loading ? "Redirecting to GitHub..." : "Continue with GitHub"}
        {!loading && <ArrowUpRight size={17} />}
      </button>

      <div className="my-7 flex items-center gap-4">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">SECURE AUTHENTICATION</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4">
        <ShieldCheck className="mt-0.5 shrink-0 text-primary" size={19} />

        <p className="text-xs leading-5 text-muted-foreground">
          Your GitHub account is used to authenticate you. Repository
          access will follow the permissions you explicitly authorize.
        </p>
      </div>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        By continuing, you agree to DevHub's Terms of Service and Privacy Policy.
      </p>
    </div>
  );
}
