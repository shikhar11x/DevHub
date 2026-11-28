import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowUpRight,
  Box,
  GitFork,
  LoaderCircle,
  LockKeyhole,
  RefreshCw,
  Search,
  Star,
} from "lucide-react";

import { fetchRepositories } from "@/services/repository.service";
import type {
  GitHubRepository,
  RepositorySort,
  RepositoryVisibility,
} from "./types";

const languageColors: Record<string, string> = {
  TypeScript: "bg-blue-400",
  JavaScript: "bg-yellow-400",
  Dart: "bg-sky-400",
  Python: "bg-emerald-400",
  Java: "bg-orange-400",
  Kotlin: "bg-purple-400",
  Go: "bg-cyan-400",
  Rust: "bg-orange-500",
  HTML: "bg-red-400",
  CSS: "bg-indigo-400",
};

const formatDate = (date: string) => {
  if (!date) return "Unknown";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function RepositoryExplorer() {
  const navigate = useNavigate();

  const [repositories, setRepositories] = useState<GitHubRepository[]>([]);
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("all");
  const [visibility, setVisibility] =
    useState<RepositoryVisibility>("all");
  const [sort, setSort] = useState<RepositorySort>("updated");

  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadInitialRepositories = async () => {
      setLoading(true);
      setError("");
      setRepositories([]);
      setPage(1);
      setHasNextPage(false);

      try {
        const result = await fetchRepositories(
          {
            page: 1,
            perPage: 20,
            sort,
            direction: "desc",
            visibility,
          },
          controller.signal
        );

        setRepositories(result.data);
        setHasNextPage(result.pagination.hasNextPage);
      } catch (err) {
        if (controller.signal.aborted) return;

        const message =
          (err as {
            response?: { data?: { message?: string } };
          }).response?.data?.message;

        setError(message || "Unable to load repositories.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadInitialRepositories();

    return () => controller.abort();
  }, [sort, visibility]);

  const languages = useMemo(() => {
    return Array.from(
      new Set(
        repositories
          .map((repo) => repo.language)
          .filter((item): item is string => Boolean(item))
      )
    ).sort();
  }, [repositories]);

  const filteredRepositories = useMemo(() => {
    const query = search.trim().toLowerCase();

    return repositories.filter((repo) => {
      const matchesSearch =
        !query ||
        repo.name.toLowerCase().includes(query) ||
        repo.full_name.toLowerCase().includes(query) ||
        (repo.description || "").toLowerCase().includes(query);

      const matchesLanguage =
        language === "all" || repo.language === language;

      return matchesSearch && matchesLanguage;
    });
  }, [repositories, search, language]);

  const loadMore = async () => {
    if (loadingMore || !hasNextPage) return;

    const nextPage = page + 1;

    setLoadingMore(true);
    setError("");

    try {
      const result = await fetchRepositories({
        page: nextPage,
        perPage: 20,
        sort,
        direction: "desc",
        visibility,
      });

      setRepositories((current) => {
        const existingIds = new Set(current.map((repo) => repo.id));

        return [
          ...current,
          ...result.data.filter((repo) => !existingIds.has(repo.id)),
        ];
      });

      setPage(nextPage);
      setHasNextPage(result.pagination.hasNextPage);
    } catch {
      setError("Unable to load more repositories. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  const retry = () => {
    setSort((current) => current);
    setVisibility((current) => current);
    // Reload using a visibility change only when the request failed.
    setError("");
    setLoading(true);

    void fetchRepositories({
      page: 1,
      perPage: 20,
      sort,
      direction: "desc",
      visibility,
    })
      .then((result) => {
        setRepositories(result.data);
        setPage(1);
        setHasNextPage(result.pagination.hasNextPage);
      })
      .catch(() => {
        setError("Unable to connect to GitHub. Please try again.");
      })
      .finally(() => setLoading(false));
  };

  return (
    <section className="mt-10">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="text-[10px] font-semibold tracking-[0.17em] text-emerald-400">
              LIVE GITHUB DATA
            </span>
          </div>

          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            Your repositories
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Explore and manage your connected GitHub repositories.
          </p>
        </div>

        <div className="text-xs text-muted-foreground">
          {repositories.length} repositories loaded
        </div>
      </div>

      <div className="mb-5 rounded-xl border border-border bg-card p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search repositories..."
              className="h-10 w-full rounded-lg border border-border bg-background pl-10 pr-3 text-xs text-foreground outline-none transition placeholder:text-muted-foreground focus:border-violet-500/60"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:w-auto">
            <select
              value={visibility}
              onChange={(event) =>
                setVisibility(event.target.value as RepositoryVisibility)
              }
              className="h-10 min-w-0 rounded-lg border border-border bg-background px-3 text-xs text-foreground outline-none focus:border-violet-500/60"
            >
              <option value="all">All visibility</option>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>

            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              className="h-10 min-w-0 rounded-lg border border-border bg-background px-3 text-xs text-foreground outline-none focus:border-violet-500/60"
            >
              <option value="all">All languages</option>
              {languages.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(event) =>
                setSort(event.target.value as RepositorySort)
              }
              className="col-span-2 h-10 rounded-lg border border-border bg-background px-3 text-xs text-foreground outline-none focus:border-violet-500/60 sm:col-span-1"
            >
              <option value="updated">Recently updated</option>
              <option value="created">Recently created</option>
              <option value="pushed">Recently pushed</option>
              <option value="full_name">Repository name</option>
            </select>
          </div>
        </div>
      </div>

      {loading && (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-border bg-card">
          <LoaderCircle
            size={25}
            className="animate-spin text-violet-400"
          />
          <p className="mt-4 text-sm font-medium text-foreground">
            Fetching your repositories
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Connecting to GitHub API...
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-red-500/20 bg-red-500/[0.03] px-5 text-center">
          <AlertCircle size={25} className="text-red-400" />
          <p className="mt-3 text-sm font-medium text-foreground">
            Something went wrong
          </p>
          <p className="mt-1 max-w-md text-xs text-muted-foreground">
            {error}
          </p>
          <button
            onClick={retry}
            className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg border border-border px-4 text-xs font-medium text-foreground transition hover:bg-muted"
          >
            <RefreshCw size={13} />
            Try again
          </button>
        </div>
      )}

      {!loading && !error && filteredRepositories.length === 0 && (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-border bg-card px-5 text-center">
          <Box size={27} className="text-muted-foreground" />

          <p className="mt-4 text-sm font-medium text-foreground">
            {repositories.length === 0
              ? "No repositories found"
              : "No matching repositories"}
          </p>

          <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
            {repositories.length === 0
              ? "Your GitHub account does not have any accessible repositories."
              : "Try changing your search query or selected filters."}
          </p>

          {(search || language !== "all") && (
            <button
              onClick={() => {
                setSearch("");
                setLanguage("all");
              }}
              className="mt-4 text-xs font-medium text-violet-400 hover:text-violet-300"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {!loading && !error && filteredRepositories.length > 0 && (
        <>
          <div className="grid gap-3 xl:grid-cols-2">
            {filteredRepositories.map((repo) => (
              <article
                key={repo.id}
                className="group rounded-xl border border-border bg-card p-5 transition-all duration-200 hover:border-violet-500/30 hover:bg-[#151823]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-violet-500/15 bg-violet-500/[0.08] text-violet-300">
                      <Box size={19} strokeWidth={1.7} />
                    </div>

                    <div className="min-w-0">
                      <button
                        onClick={() =>
                          navigate(
                            `/repositories/${encodeURIComponent(repo.full_name.split("/")[0])}/${encodeURIComponent(repo.name)}`
                          )
                        }
                        className="inline-flex max-w-full items-center gap-1.5 text-left text-sm font-semibold text-foreground transition hover:text-violet-300"
                      >
                        <span className="truncate">{repo.name}</span>
                        <ArrowUpRight
                          size={13}
                          className="shrink-0 opacity-0 transition group-hover:opacity-100"
                        />
                      </button>

                      <p className="mt-1 truncate text-[10px] text-muted-foreground">
                        {repo.full_name}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[10px] text-muted-foreground">
                    {repo.private ? (
                      <LockKeyhole size={11} />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    )}
                    {repo.private ? "Private" : "Public"}
                  </span>
                </div>

                <p className="mt-4 min-h-10 text-xs leading-5 text-muted-foreground">
                  {repo.description || "No description provided."}
                </p>

                {repo.topics.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {repo.topics.slice(0, 4).map((topic) => (
                      <span
                        key={topic}
                        className="rounded-md border border-violet-500/15 bg-violet-500/[0.06] px-2 py-1 text-[9px] text-violet-300"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4 text-[10px] text-muted-foreground">
                  {repo.language && (
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          languageColors[repo.language] || "bg-violet-400"
                        }`}
                      />
                      {repo.language}
                    </span>
                  )}

                  <span className="inline-flex items-center gap-1">
                    <Star size={12} />
                    {repo.stargazers_count}
                  </span>

                  <span className="inline-flex items-center gap-1">
                    <GitFork size={12} />
                    {repo.forks_count}
                  </span>

                  <span className="ml-auto">
                    Updated {formatDate(repo.updated_at)}
                  </span>
                </div>

                {repo.archived && (
                  <div className="mt-3 text-[10px] font-medium text-amber-400">
                    Archived repository
                  </div>
                )}
              </article>
            ))}
          </div>

          <div className="mt-6 flex flex-col items-center gap-3">
            <p className="text-[10px] text-muted-foreground">
              Showing {filteredRepositories.length} matching repositories
              from {repositories.length} loaded
            </p>

            {hasNextPage && (
              <button
                onClick={loadMore}
                disabled={loadingMore}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-5 text-xs font-medium text-foreground transition hover:border-violet-500/40 hover:bg-[#191D28] disabled:opacity-50"
              >
                {loadingMore ? (
                  <>
                    <LoaderCircle size={14} className="animate-spin" />
                    Loading...
                  </>
                ) : (
                  "Load more repositories"
                )}
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}