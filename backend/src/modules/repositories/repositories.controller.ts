import type { Request, Response } from "express";
import { User } from "../users/user.model";
import { decryptToken } from "../../utils/token-encryption";
import {
  fetchUserRepositories,
  GitHubApiError,
} from "./github.service";

const getQueryString = (
  value: unknown,
  fallback: string
): string => {
  return typeof value === "string" ? value : fallback;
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

    const user = await User.findById(userId).select(
      "+githubAccessTokenEncrypted"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found",
      });
    }

    const encryptedToken = user.get(
      "githubAccessTokenEncrypted"
    ) as string | undefined;

    if (!encryptedToken) {
      return res.status(401).json({
        success: false,
        message: "GitHub connection not found. Please reconnect.",
      });
    }

    const accessToken = decryptToken(encryptedToken);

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
    console.error("Repository fetch failed:", error);

    if (error instanceof GitHubApiError) {
      if (error.status === 401) {
        return res.status(401).json({
          success: false,
          message: "GitHub authorization expired. Please reconnect.",
        });
      }

      if (error.status === 403) {
        return res.status(403).json({
          success: false,
          message: "GitHub API rate limit or permission restriction.",
        });
      }

      return res.status(502).json({
        success: false,
        message: "GitHub API request failed",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to load repositories",
    });
  }
};