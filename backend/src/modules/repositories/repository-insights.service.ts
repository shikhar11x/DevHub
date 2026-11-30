
import { GitHubApiError } from "./github.service";

interface GitHubCommitResponse {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: {
      name: string;
      date: string;
    } | null;
  };
  author: {
    login: string;
    avatar_url: string;
    html_url: string;
  } | null;
}

interface GitHubContributorResponse {
  login: string;
  avatar_url: string;
  html_url: string;
  contributions: number;
}

interface GitHubWeeklyActivity {
  week: number;
  total: number;
  days: number[];
}

const githubGet = async <T>(
  accessToken: string,
  endpoint: string
): Promise<T> => {
  const response = await fetch(`https://api.github.com${endpoint}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "DevHub",
    },
  });

  if (!response.ok) {
    let message = "GitHub insights request failed";

    try {
      const error = (await response.json()) as { message?: string };
      message = error.message || message;
    } catch {
      // Keep the default message.
    }

    throw new GitHubApiError(message, response.status);
  }

  return response.json() as Promise<T>;
};

const fetchWeeklyActivity = async (
  accessToken: string,
  owner: string,
  repo: string
): Promise<GitHubWeeklyActivity[]> => {
  const endpoint = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/stats/commit_activity`;

  const response = await fetch(`https://api.github.com${endpoint}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "DevHub",
    },
  });

  // GitHub may return 202 while calculating repository statistics.
  if (response.status === 202 || response.status === 204) {
    return [];
  }

  if (!response.ok) {
    throw new GitHubApiError(
      "Unable to load weekly commit activity",
      response.status
    );
  }

  return (await response.json()) as GitHubWeeklyActivity[];
};

export const fetchRepositoryInsights = async (
  accessToken: string,
  owner: string,
  repo: string
) => {
  const base = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

  const [languages, commits, contributors, weeklyActivity] =
    await Promise.all([
      githubGet<Record<string, number>>(
        accessToken,
        `${base}/languages`
      ),

      githubGet<GitHubCommitResponse[]>(
        accessToken,
        `${base}/commits?per_page=8`
      ),

      githubGet<GitHubContributorResponse[]>(
        accessToken,
        `${base}/contributors?per_page=8`
      ),

      fetchWeeklyActivity(accessToken, owner, repo),
    ]);

  return {
    languages,

    recentCommits: commits.map((item) => ({
      sha: item.sha,
      url: item.html_url,
      message: item.commit.message,
      authorName: item.commit.author?.name ?? "Unknown",
      authorLogin: item.author?.login ?? null,
      authorAvatarUrl: item.author?.avatar_url ?? null,
      authorUrl: item.author?.html_url ?? null,
      date: item.commit.author?.date ?? null,
    })),

    contributors: contributors.map((item) => ({
      login: item.login,
      avatarUrl: item.avatar_url,
      url: item.html_url,
      contributions: item.contributions,
    })),

    weeklyActivity,
  };
};
