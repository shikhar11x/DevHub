
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Code2,
  ExternalLink,
  File,
  FileCode2,
  FileText,
  Folder,
  GitBranch,
  GitFork,
  LoaderCircle,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  Star,
} from "lucide-react";

import {
  fetchRepositoryBranches,
  fetchRepositoryContents,
  fetchRepositoryDetails,
  fetchRepositoryReadme,
} from "@/services/repository.service";

import type {
  GitHubBranch,
  GitHubContentFile,
  GitHubContentItem,
  GitHubRepository,
  RepositoryReadme,
} from "./types";

const formatDate = (date: string) => {
  if (!date) return "Unknown";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const isTextFile = (name: string) => {
  const extensions = [
    ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs",
    ".json", ".html", ".css", ".scss", ".sass",
    ".md", ".mdx", ".txt", ".yml", ".yaml",
    ".xml", ".svg", ".sh", ".bash", ".ps1",
    ".py", ".java", ".kt", ".dart", ".go",
    ".rs", ".c", ".cpp", ".h", ".hpp",
    ".sql", ".env", ".gitignore", ".dockerfile",
    ".toml", ".ini", ".properties", ".gradle",
    ".php", ".rb", ".swift", ".vue", ".svelte",
  ];

  return (
    extensions.some((extension) => name.toLowerCase().endsWith(extension)) ||
    name === "Dockerfile" ||
    name === "Makefile" ||
    name === ".gitignore" ||
    name === ".env"
  );
};

export default function RepositoryDetailPage() {
  const { owner = "", repo = "" } = useParams();
  const navigate = useNavigate();

  const [repository, setRepository] =
    useState<GitHubRepository | null>(null);
  const [branches, setBranches] = useState<GitHubBranch[]>([]);
  const [selectedBranch, setSelectedBranch] = useState("");

  const [contents, setContents] = useState<GitHubContentItem[]>([]);
  const [currentPath, setCurrentPath] = useState("");
  const [selectedFile, setSelectedFile] =
    useState<GitHubContentFile | null>(null);

  const [readme, setReadme] = useState<RepositoryReadme | null>(null);

  const [loading, setLoading] = useState(true);
  const [contentsLoading, setContentsLoading] = useState(false);
  const [readmeLoading, setReadmeLoading] = useState(false);
  const [error, setError] = useState("");

  // Load repository metadata and available branches.
  useEffect(() => {
    let active = true;

    const loadRepository = async () => {
      setLoading(true);
      setError("");

      try {
        const [repositoryData, branchData] = await Promise.all([
          fetchRepositoryDetails(owner, repo),
          fetchRepositoryBranches(owner, repo),
        ]);

        if (!active) return;

        setRepository(repositoryData);
        setBranches(branchData);
        setSelectedBranch(repositoryData.default_branch);
      } catch (err) {
        if (!active) return;

        const message = (
          err as {
            response?: { data?: { message?: string } };
          }
        ).response?.data?.message;

        setError(message || "Unable to load repository details.");
      } finally {
        if (active) setLoading(false);
      }
    };

    if (owner && repo) {
      void loadRepository();
    }

    return () => {
      active = false;
    };
  }, [owner, repo]);

  // Load folder contents whenever path or branch changes.
  useEffect(() => {
    let active = true;

    const loadContents = async () => {
      if (!selectedBranch) return;

      setContentsLoading(true);
      setSelectedFile(null);

      try {
        const result = await fetchRepositoryContents(
          owner,
          repo,
          currentPath,
          selectedBranch
        );

        if (!active) return;

        if (Array.isArray(result)) {
          const sorted = [...result].sort((a, b) => {
            if (a.type === "dir" && b.type !== "dir") return -1;
            if (a.type !== "dir" && b.type === "dir") return 1;
            return a.name.localeCompare(b.name);
          });

          setContents(sorted);
        } else {
          setContents([]);
          setSelectedFile(result);
        }
      } catch (err) {
        if (!active) return;

        setContents([]);
        const message = (
          err as {
            response?: { data?: { message?: string } };
          }
        ).response?.data?.message;

        setError(message || "Unable to load repository contents.");
      } finally {
        if (active) setContentsLoading(false);
      }
    };

    if (selectedBranch) {
      void loadContents();
    }

    return () => {
      active = false;
    };
  }, [owner, repo, currentPath, selectedBranch]);

  // Load README for the currently selected branch.
  useEffect(() => {
    let active = true;

    const loadReadme = async () => {
      if (!selectedBranch) return;

      setReadmeLoading(true);

      try {
        const result = await fetchRepositoryReadme(
          owner,
          repo,
          selectedBranch
        );

        if (active) setReadme(result);
      } catch {
        if (active) setReadme(null);
      } finally {
        if (active) setReadmeLoading(false);
      }
    };

    if (selectedBranch) {
      void loadReadme();
    }

    return () => {
      active = false;
    };
  }, [owner, repo, selectedBranch]);

  const breadcrumbs = useMemo(
    () => currentPath.split("/").filter(Boolean),
    [currentPath]
  );

  const openItem = (item: GitHubContentItem) => {
    if (item.type === "dir") {
      setCurrentPath(item.path);
      setSelectedFile(null);
      return;
    }

    if (item.type !== "file") return;

    if (!isTextFile(item.name)) {
      window.open(item.html_url, "_blank", "noopener,noreferrer");
      return;
    }

    void fetchRepositoryContents(
      owner,
      repo,
      item.path,
      selectedBranch
    )
      .then((result) => {
        if (!Array.isArray(result)) {
          setSelectedFile(result);
        }
      })
      .catch(() => {
        setError("Unable to open this file.");
      });
  };

  const goToParent = () => {
    const segments = currentPath.split("/").filter(Boolean);
    segments.pop();
    setCurrentPath(segments.join("/"));
    setSelectedFile(null);
  };

  const goToBreadcrumb = (index: number) => {
    setCurrentPath(breadcrumbs.slice(0, index + 1).join("/"));
    setSelectedFile(null);
  };

  const retry = () => {
    setError("");
    setCurrentPath("");
    setSelectedFile(null);

    // Reload repository data by refreshing the current route.
    navigate(0);
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <LoaderCircle size={27} className="animate-spin text-violet-400" />
        <p className="mt-4 text-sm font-medium text-foreground">
          Loading repository
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Fetching repository metadata from GitHub...
        </p>
      </div>
    );
  }

  if (error && !repository) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-xl border border-red-500/20 bg-red-500/[0.03] px-5 text-center">
        <AlertCircle size={28} className="text-red-400" />
        <h2 className="mt-4 text-base font-semibold text-foreground">
          Unable to open repository
        </h2>
        <p className="mt-2 max-w-md text-xs text-muted-foreground">
          {error}
        </p>
        <button
          onClick={retry}
          className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg border border-border px-4 text-xs text-foreground hover:bg-muted"
        >
          <RefreshCw size={13} />
          Try again
        </button>
      </div>
    );
  }

  if (!repository) return null;

  return (
    <div className="space-y-6 pb-10">
      <button
        onClick={() => navigate("/dashboard")}
        className="inline-flex items-center gap-2 text-xs text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft size={14} />
        Back to repositories
      </button>

      {/* Repository header */}
      <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-violet-500/20 bg-violet-500/[0.08] px-2 py-1 text-[9px] font-semibold tracking-wider text-violet-300">
                REPOSITORY
              </span>
              {repository.archived && (
                <span className="rounded-md border border-amber-500/20 bg-amber-500/[0.07] px-2 py-1 text-[9px] text-amber-400">
                  ARCHIVED
                </span>
              )}
            </div>

            <h1 className="break-all text-2xl font-semibold tracking-tight text-foreground">
              {repository.full_name}
            </h1>

            <p className="mt-2 max-w-2xl text-xs leading-6 text-muted-foreground">
              {repository.description || "No repository description provided."}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                {repository.private ? (
                  <LockKeyhole size={13} />
                ) : (
                  <ShieldCheck size={13} />
                )}
                {repository.private ? "Private" : "Public"}
              </span>

              <span className="inline-flex items-center gap-1.5">
                <Star size={13} />
                {repository.stargazers_count} stars
              </span>

              <span className="inline-flex items-center gap-1.5">
                <GitFork size={13} />
                {repository.forks_count} forks
              </span>

              <span>
                Updated {formatDate(repository.updated_at)}
              </span>
            </div>

            {repository.topics.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {repository.topics.map((topic) => (
                  <span
                    key={topic}
                    className="rounded-md border border-border bg-background px-2 py-1 text-[10px] text-muted-foreground"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            )}
          </div>

          <a
            href={repository.html_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-border px-3 text-xs font-medium text-foreground transition hover:border-violet-500/40 hover:bg-muted"
          >
            View on GitHub
            <ExternalLink size={13} />
          </a>
        </div>

        <div className="mt-6 grid gap-3 border-t border-border pt-5 sm:grid-cols-3">
          <div>
            <p className="text-[10px] text-muted-foreground">Primary language</p>
            <p className="mt-1 text-xs font-medium text-foreground">
              {repository.language || "Not detected"}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground">Default branch</p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
              <GitBranch size={13} className="text-violet-400" />
              {repository.default_branch}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground">Open issues</p>
            <p className="mt-1 text-xs font-medium text-foreground">
              {repository.open_issues_count}
            </p>
          </div>
        </div>
      </section>

      {/* Branch and file explorer */}
      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex flex-col justify-between gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Code explorer
            </h2>
            <p className="mt-1 text-[10px] text-muted-foreground">
              Browse repository files and directories
            </p>
          </div>

          <div className="relative">
            <GitBranch
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <select
              value={selectedBranch}
              onChange={(event) => {
                setSelectedBranch(event.target.value);
                setCurrentPath("");
                setSelectedFile(null);
              }}
              className="h-9 w-full min-w-48 appearance-none rounded-lg border border-border bg-background pl-9 pr-8 text-xs text-foreground outline-none focus:border-violet-500/60"
            >
              {branches.map((branch) => (
                <option key={branch.name} value={branch.name}>
                  {branch.name}{branch.protected ? " · protected" : ""}
                </option>
              ))}
            </select>
            <ChevronDown
              size={13}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
          </div>
        </div>

        <div className="border-b border-border bg-background/50 px-4 py-3">
          <div className="flex flex-wrap items-center gap-1 text-[11px]">
            <button
              onClick={() => {
                setCurrentPath("");
                setSelectedFile(null);
              }}
              className="font-medium text-violet-400 hover:text-violet-300"
            >
              {repository.name}
            </button>

            {breadcrumbs.map((part, index) => (
              <span key={`${part}-${index}`} className="inline-flex items-center gap-1">
                <ChevronRight size={12} className="text-muted-foreground" />
                <button
                  onClick={() => goToBreadcrumb(index)}
                  className={`max-w-32 truncate ${
                    index === breadcrumbs.length - 1
                      ? "font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {part}
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="grid min-h-[430px] lg:grid-cols-[minmax(230px,0.8fr)_minmax(0,1.7fr)]">
          {/* File tree */}
          <div className="min-w-0 border-b border-border lg:border-b-0 lg:border-r">
            <div className="flex h-11 items-center justify-between border-b border-border px-4">
              <span className="text-[10px] font-semibold tracking-wider text-muted-foreground">
                FILES
              </span>
              <span className="text-[10px] text-muted-foreground">
                {contents.length} items
              </span>
            </div>

            {contentsLoading ? (
              <div className="flex h-48 items-center justify-center">
                <LoaderCircle
                  size={20}
                  className="animate-spin text-violet-400"
                />
              </div>
            ) : contents.length === 0 && !selectedFile ? (
              <div className="px-4 py-10 text-center">
                <Folder size={22} className="mx-auto text-muted-foreground" />
                <p className="mt-3 text-xs text-muted-foreground">
                  This directory is empty.
                </p>
              </div>
            ) : (
              <div className="max-h-[520px] overflow-y-auto p-2">
                {currentPath && (
                  <button
                    onClick={goToParent}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <Folder size={14} />
                    ..
                  </button>
                )}

                {contents.map((item) => {
                  const isDirectory = item.type === "dir";
                  const isSelected = selectedFile?.path === item.path;

                  return (
                    <button
                      key={item.path}
                      onClick={() => openItem(item)}
                      className={`flex w-full min-w-0 items-center gap-2 rounded-md px-3 py-2 text-left text-xs transition ${
                        isSelected
                          ? "bg-violet-500/10 text-violet-300"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      {isDirectory ? (
                        <Folder size={14} className="shrink-0 text-amber-400" />
                      ) : (
                        <File size={14} className="shrink-0 text-sky-400" />
                      )}
                      <span className="truncate">{item.name}</span>
                      {isDirectory && (
                        <ChevronRight
                          size={12}
                          className="ml-auto shrink-0"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* File content viewer */}
          <div className="min-w-0">
            <div className="flex h-11 items-center justify-between gap-3 border-b border-border px-4">
              <div className="flex min-w-0 items-center gap-2">
                {selectedFile ? (
                  <FileCode2 size={14} className="shrink-0 text-violet-400" />
                ) : (
                  <Code2 size={14} className="shrink-0 text-violet-400" />
                )}
                <span className="truncate text-[10px] font-semibold tracking-wider text-muted-foreground">
                  {selectedFile?.name || "PREVIEW"}
                </span>
              </div>

              {selectedFile && (
                <span className="shrink-0 text-[10px] text-muted-foreground">
                  {formatSize(selectedFile.size)}
                </span>
              )}
            </div>

            {selectedFile ? (
              <div className="max-h-[520px] overflow-auto bg-[#0B0D12]">
                <pre className="min-w-max p-4 text-[11px] leading-6 text-slate-300">
                  <code>
                    {selectedFile.content
                      .split("\n")
                      .map((line, index) => (
                        <span key={index} className="flex">
                          <span className="mr-5 inline-block w-8 shrink-0 select-none text-right text-slate-600">
                            {index + 1}
                          </span>
                          <span>{line || " "}</span>
                        </span>
                      ))}
                  </code>
                </pre>
              </div>
            ) : (
              <div className="flex min-h-[320px] flex-col items-center justify-center px-5 text-center">
                <FileText size={27} className="text-muted-foreground" />
                <p className="mt-3 text-xs font-medium text-foreground">
                  Select a file to preview
                </p>
                <p className="mt-1 max-w-xs text-[10px] leading-5 text-muted-foreground">
                  Choose a file from the explorer to inspect its source code.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* README preview */}
      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <FileText size={15} className="text-violet-400" />
            <h2 className="text-sm font-semibold text-foreground">
              README
            </h2>
          </div>
          {readme && (
            <span className="text-[10px] text-muted-foreground">
              {readme.path}
            </span>
          )}
        </div>

        {readmeLoading ? (
          <div className="flex h-32 items-center justify-center">
            <LoaderCircle
              size={20}
              className="animate-spin text-violet-400"
            />
          </div>
        ) : readme ? (
          <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap break-words p-5 text-xs leading-6 text-muted-foreground">
            {readme.content}
          </pre>
        ) : (
          <div className="px-5 py-10 text-center">
            <FileText
              size={22}
              className="mx-auto text-muted-foreground"
            />
            <p className="mt-3 text-xs text-muted-foreground">
              No README file found for this branch.
            </p>
          </div>
        )}
      </section>

      {error && repository && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/[0.04] px-4 py-3 text-xs text-red-400">
          <AlertCircle size={14} />
          {error}
        </div>
      )}
    </div>
  );
}
