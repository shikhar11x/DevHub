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

export interface RepositoryResponse {
  success: boolean;
  data: GitHubRepository[];
  pagination: {
    page: number;
    perPage: number;
    hasNextPage: boolean;
  };
}

export type RepositorySort =
  | "updated"
  | "created"
  | "pushed"
  | "full_name";

export type RepositoryVisibility = "all" | "public" | "private";