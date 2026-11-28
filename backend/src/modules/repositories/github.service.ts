
export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  private: boolean;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  default_branch: string;
  created_at: string;
  updated_at: string;
  pushed_at: string | null;
  topics: string[];
  archived: boolean;
  fork: boolean;
}

interface RepositoryOptions {
  page: number;
  perPage: number;
  sort: string;
  direction: string;
  visibility: string;
}

export interface GitHubBranch {
  name: string;
  commit: {
    sha: string;
  };
  protected: boolean;
}

export interface GitHubContentItem {
  name: string;
  path: string;
  sha: string;
  size: number;
  type: "file" | "dir" | "symlink" | "submodule";
  html_url: string;
}

interface GitHubContentFile extends GitHubContentItem {
  type: "file";
  encoding: string;
  content: string;
}

export class GitHubApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "GitHubApiError";
  }
}

const githubRequest = async <T>(
  accessToken: string,
  endpoint: string
): Promise<T> => {
  const response = await fetch(
    `https://api.github.com${endpoint}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "DevHub",
      },
    }
  );

  if (!response.ok) {
    let message = "GitHub API request failed";

    try {
      const errorData = (await response.json()) as {
        message?: string;
      };

      message = errorData.message || message;
    } catch {
      // Keep default message.
    }

    throw new GitHubApiError(message, response.status);
  }

  return response.json() as Promise<T>;
};

export const fetchUserRepositories = async (
  accessToken: string,
  options: RepositoryOptions
) => {
  const params = new URLSearchParams({
    affiliation: "owner,collaborator,organization_member",
    visibility: options.visibility,
    sort: options.sort,
    direction: options.direction,
    per_page: String(options.perPage),
    page: String(options.page),
  });

  const response = await fetch(
    `https://api.github.com/user/repos?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "DevHub",
      },
    }
  );

  if (!response.ok) {
    let message = "Unable to fetch GitHub repositories";

    try {
      const errorData = (await response.json()) as {
        message?: string;
      };

      message = errorData.message || message;
    } catch {
      // Keep default message.
    }

    throw new GitHubApiError(message, response.status);
  }

  const repositories =
    (await response.json()) as GitHubRepository[];

  const linkHeader = response.headers.get("Link") || "";

  return {
    repositories,
    hasNextPage: linkHeader.includes('rel="next"'),
  };
};

export const fetchRepositoryDetails = (
  accessToken: string,
  owner: string,
  repo: string
) => {
  return githubRequest<GitHubRepository>(
    accessToken,
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
  );
};

export const fetchRepositoryBranches = (
  accessToken: string,
  owner: string,
  repo: string
) => {
  return githubRequest<GitHubBranch[]>(
    accessToken,
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/branches?per_page=100`
  );
};

export const fetchRepositoryContents = (
  accessToken: string,
  owner: string,
  repo: string,
  path: string,
  branch?: string
) => {
  const params = new URLSearchParams();

  if (branch) {
    params.set("ref", branch);
  }

  const query = params.toString();
  const encodedPath = path
    .split("/")
    .map(encodeURIComponent)
    .join("/");

  const endpoint =
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents` +
    (encodedPath ? `/${encodedPath}` : "") +
    (query ? `?${query}` : "");

  return githubRequest<GitHubContentItem[] | GitHubContentFile>(
    accessToken,
    endpoint
  );
};

export const fetchRepositoryReadme = (
  accessToken: string,
  owner: string,
  repo: string,
  branch?: string
) => {
  const params = new URLSearchParams();

  if (branch) {
    params.set("ref", branch);
  }

  const query = params.toString();

  return githubRequest<GitHubContentFile>(
    accessToken,
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme${query ? `?${query}` : ""}`
  );
};
