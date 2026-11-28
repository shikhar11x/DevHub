
import { api } from "./api";

import type {
  ApiResponse,
  GitHubBranch,
  GitHubContentFile,
  GitHubContentItem,
  GitHubRepository,
  RepositoryReadme,
  RepositoryResponse,
} from "@/features/repositories/types";

export interface FetchRepositoryParams {
  page: number;
  perPage: number;
  sort: string;
  direction: string;
  visibility: string;
}

export const fetchRepositories = async (
  params: FetchRepositoryParams,
  signal?: AbortSignal
) => {
  const response = await api.get<RepositoryResponse>(
    "/repositories",
    {
      params: {
        page: params.page,
        per_page: params.perPage,
        sort: params.sort,
        direction: params.direction,
        visibility: params.visibility,
      },
      signal,
    }
  );

  return response.data;
};

export const fetchRepositoryDetails = async (
  owner: string,
  repo: string
) => {
  const response = await api.get<ApiResponse<GitHubRepository>>(
    `/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
  );

  return response.data.data;
};

export const fetchRepositoryBranches = async (
  owner: string,
  repo: string
) => {
  const response = await api.get<ApiResponse<GitHubBranch[]>>(
    `/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/branches`
  );

  return response.data.data;
};

export const fetchRepositoryContents = async (
  owner: string,
  repo: string,
  path = "",
  branch?: string
) => {
  const response = await api.get<
    ApiResponse<GitHubContentItem[] | GitHubContentFile>
  >(
    `/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents`,
    {
      params: {
        ...(path ? { path } : {}),
        ...(branch ? { branch } : {}),
      },
    }
  );

  return response.data.data;
};

export const fetchRepositoryReadme = async (
  owner: string,
  repo: string,
  branch?: string
) => {
  const response = await api.get<ApiResponse<RepositoryReadme>>(
    `/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`,
    {
      params: branch ? { branch } : {},
    }
  );

  return response.data.data;
};
