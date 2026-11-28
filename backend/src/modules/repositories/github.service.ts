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

export class GitHubApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "GitHubApiError";
  }
}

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
      // Keep the default error message.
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