
import type { Request, Response } from "express";

import {
  getAccessToken,
  getRepositoryParams,
  handleGitHubError,
} from "./repositories.controller";

import { fetchRepositoryInsights } from "./repository-insights.service";

export const getRepositoryInsights = async (
  req: Request,
  res: Response
) => {
  try {
    const { owner, repo } = getRepositoryParams(req);

    const accessToken = await getAccessToken(
      res.locals.userId as string
    );

    const insights = await fetchRepositoryInsights(
      accessToken,
      owner,
      repo
    );

    return res.status(200).json({
      success: true,
      data: insights,
    });
  } catch (error) {
    return handleGitHubError(
      error,
      res,
      "Unable to load repository insights"
    );
  }
};
