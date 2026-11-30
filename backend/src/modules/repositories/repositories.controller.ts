
import type { Request, Response } from "express";
import { User } from "../users/user.model";
import { decryptToken } from "../../utils/token-encryption";
import {
  fetchUserRepositories,
  fetchRepositoryDetails,
  fetchRepositoryBranches,
  fetchRepositoryContents,
  fetchRepositoryReadme,
  GitHubApiError,
} from "./github.service";

const getQueryString = (
  value: unknown,
  fallback: string
): string => {
  return typeof value === "string" ? value : fallback;
};

export const getAccessToken = async (userId: string) => {
  const user = await User.findById(userId).select(
    "+githubAccessTokenEncrypted"
  );

  if (!user) {
    throw new GitHubApiError("User account not found", 404);
  }

  const encryptedToken = user.get(
    "githubAccessTokenEncrypted"
  ) as string | undefined;

  if (!encryptedToken) {
    throw new GitHubApiError(
      "GitHub connection not found. Please reconnect.",
      401
    );
  }

  return decryptToken(encryptedToken);
};

export const getRepositoryParams = (req: Request) => {
  const owner = req.params.owner;
  const repo = req.params.repo;

  if (
    typeof owner !== "string" ||
    typeof repo !== "string" ||
    !/^[a-zA-Z0-9-]+$/.test(owner) ||
    !/^[a-zA-Z0-9._-]+$/.test(repo)
  ) {
    throw new GitHubApiError("Invalid repository identifier", 400);
  }

  return { owner, repo };
};

export const handleGitHubError = (
  error: unknown,
  res: Response,
  fallback: string
) => {
  console.error("GitHub repository request failed:", error);

  if (error instanceof GitHubApiError) {
    const messages: Record<number, string> = {
      400: error.message,
      401: "GitHub authorization expired. Please reconnect.",
      403: "GitHub API rate limit or permission restriction.",
      404: "Repository or requested resource not found.",
    };

    const status = [400, 401, 403, 404].includes(error.status)
      ? error.status
      : 502;

    return res.status(status).json({
      success: false,
      message: messages[error.status] || fallback,
    });
  }

  return res.status(500).json({
    success: false,
    message: fallback,
  });
};

export const getRepositories = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = res.locals.userId as string;

    const page = Math.max(
      1,
      Number(getQueryString(req.query.page, "1")) || 1
    );

    const perPage = Math.min(
      100,
      Math.max(
        1,
        Number(getQueryString(req.query.per_page, "20")) || 20
      )
    );

    const requestedSort = getQueryString(
      req.query.sort,
      "updated"
    );

    const allowedSorts = [
      "created",
      "updated",
      "pushed",
      "full_name",
    ];

    const sort = allowedSorts.includes(requestedSort)
      ? requestedSort
      : "updated";

    const requestedDirection = getQueryString(
      req.query.direction,
      "desc"
    );

    const direction =
      requestedDirection === "asc" ? "asc" : "desc";

    const requestedVisibility = getQueryString(
      req.query.visibility,
      "all"
    );

    const visibility = ["all", "public", "private"].includes(
      requestedVisibility
    )
      ? requestedVisibility
      : "all";

    const accessToken = await getAccessToken(userId);

    const result = await fetchUserRepositories(accessToken, {
      page,
      perPage,
      sort,
      direction,
      visibility,
    });

    return res.status(200).json({
      success: true,
      data: result.repositories,
      pagination: {
        page,
        perPage,
        hasNextPage: result.hasNextPage,
      },
    });
  } catch (error) {
    return handleGitHubError(
      error,
      res,
      "Unable to load repositories"
    );
  }
};

export const getRepositoryDetails = async (
  req: Request,
  res: Response
) => {
  try {
    const { owner, repo } = getRepositoryParams(req);
    const accessToken = await getAccessToken(
      res.locals.userId as string
    );

    const repository = await fetchRepositoryDetails(
      accessToken,
      owner,
      repo
    );

    return res.status(200).json({
      success: true,
      data: repository,
    });
  } catch (error) {
    return handleGitHubError(
      error,
      res,
      "Unable to load repository details"
    );
  }
};

export const getRepositoryBranches = async (
  req: Request,
  res: Response
) => {
  try {
    const { owner, repo } = getRepositoryParams(req);
    const accessToken = await getAccessToken(
      res.locals.userId as string
    );

    const branches = await fetchRepositoryBranches(
      accessToken,
      owner,
      repo
    );

    return res.status(200).json({
      success: true,
      data: branches,
    });
  } catch (error) {
    return handleGitHubError(
      error,
      res,
      "Unable to load repository branches"
    );
  }
};

export const getRepositoryContents = async (
  req: Request,
  res: Response
) => {
  try {
    const { owner, repo } = getRepositoryParams(req);
    const accessToken = await getAccessToken(
      res.locals.userId as string
    );

    const path = getQueryString(req.query.path, "");
    const branch = getQueryString(req.query.branch, "");

    if (path.length > 1024 || path.includes("\0")) {
      throw new GitHubApiError("Invalid file path", 400);
    }

    const contents = await fetchRepositoryContents(
      accessToken,
      owner,
      repo,
      path,
      branch || undefined
    );

    if (!Array.isArray(contents) && contents.type === "file") {
      if (contents.encoding !== "base64") {
        throw new GitHubApiError(
          "Unsupported file encoding",
          502
        );
      }

      return res.status(200).json({
        success: true,
        data: {
          ...contents,
          content: Buffer.from(
            contents.content.replace(/\n/g, ""),
            "base64"
          ).toString("utf-8"),
        },
      });
    }

    return res.status(200).json({
      success: true,
      data: contents,
    });
  } catch (error) {
    return handleGitHubError(
      error,
      res,
      "Unable to load repository contents"
    );
  }
};

export const getRepositoryReadme = async (
  req: Request,
  res: Response
) => {
  try {
    const { owner, repo } = getRepositoryParams(req);
    const accessToken = await getAccessToken(
      res.locals.userId as string
    );

    const branch = getQueryString(req.query.branch, "");

    const readme = await fetchRepositoryReadme(
      accessToken,
      owner,
      repo,
      branch || undefined
    );

    if (readme.encoding !== "base64") {
      throw new GitHubApiError(
        "Unsupported README encoding",
        502
      );
    }

    return res.status(200).json({
      success: true,
      data: {
        name: readme.name,
        path: readme.path,
        content: Buffer.from(
          readme.content.replace(/\n/g, ""),
          "base64"
        ).toString("utf-8"),
      },
    });
  } catch (error) {
    return handleGitHubError(
      error,
      res,
      "Unable to load repository README"
    );
  }
};
