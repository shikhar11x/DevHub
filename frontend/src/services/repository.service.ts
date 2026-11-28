import { api } from "./api";
import type {
  RepositoryResponse,
  RepositorySort,
  RepositoryVisibility,
} from "@/features/repositories/types";

interface FetchRepositoriesParams {
  page?: number;
  perPage?: number;
  sort?: RepositorySort;
  direction?: "asc" | "desc";
  visibility?: RepositoryVisibility;
}

export const fetchRepositories = async (
  params: FetchRepositoriesParams = {},
  signal?: AbortSignal
): Promise<RepositoryResponse> => {
  const response = await api.get<RepositoryResponse>("/repositories", {
    params: {
      page: params.page ?? 1,
      per_page: params.perPage ?? 20,
      sort: params.sort ?? "updated",
      direction: params.direction ?? "desc",
      visibility: params.visibility ?? "all",
    },
    signal,
  });

  return response.data;
};