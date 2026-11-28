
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

export interface GitHubContentFile extends GitHubContentItem {
  type: "file";
  encoding: string;
  content: string;
}

export interface RepositoryReadme {
  name: string;
  path: string;
  content: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}
