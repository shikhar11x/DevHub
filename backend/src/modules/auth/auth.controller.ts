
import type { Request, Response } from "express";
import { randomBytes, timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";
import { User } from "../users/user.model";
import { authenticateGitHubUser } from "./auth.service";

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax" as const,
};

const getFrontendUrl = () =>
  process.env.FRONTEND_URL || "http://localhost:5173";

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters");
  }

  return secret;
};

export const startGitHubLogin = (_req: Request, res: Response) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const callbackUrl = process.env.GITHUB_CALLBACK_URL;

  if (!clientId || !callbackUrl) {
    return res.status(500).json({
      success: false,
      message: "GitHub OAuth is not configured",
    });
  }

  const state = randomBytes(32).toString("hex");

  res.cookie("github_oauth_state", state, {
    ...cookieOptions,
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: callbackUrl,
    scope: "read:user user:email repo",
    state,
  });

  return res.redirect(
    `https://github.com/login/oauth/authorize?${params.toString()}`
  );
};

export const handleGitHubCallback = async (
  req: Request,
  res: Response
) => {
  const { code, state, error } = req.query;
  const savedState = req.cookies?.github_oauth_state;

  res.clearCookie("github_oauth_state", cookieOptions);

  if (error || typeof code !== "string" ||
      typeof state !== "string" ||
      typeof savedState !== "string") {
    return res.redirect(
      `${getFrontendUrl()}/login?error=github_auth_failed`
    );
  }

  const received = Buffer.from(state);
  const expected = Buffer.from(savedState);

  if (
    received.length !== expected.length ||
    !timingSafeEqual(received, expected)
  ) {
    return res.redirect(
      `${getFrontendUrl()}/login?error=invalid_oauth_state`
    );
  }

  try {
    const user = await authenticateGitHubUser(code);

    const sessionToken = jwt.sign(
      { sub: user._id.toString() },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    res.cookie("devhub_session", sessionToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.redirect(`${getFrontendUrl()}/dashboard`);
  } catch (err) {
    console.error("GitHub OAuth callback failed:", err);

    return res.redirect(
      `${getFrontendUrl()}/login?error=github_auth_failed`
    );
  }
};

export const getCurrentUser = async (
  req: Request,
  res: Response
) => {
  try {
    const token = req.cookies?.devhub_session;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated",
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());

    if (typeof decoded === "string" || !decoded.sub) {
      return res.status(401).json({
        success: false,
        message: "Invalid session",
      });
    }

    const user = await User.findById(decoded.sub).select(
      "-githubAccessTokenEncrypted"
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      data: user,
    });
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session",
    });
  }
};

export const logout = (_req: Request, res: Response) => {
  res.clearCookie("devhub_session", cookieOptions);

  return res.json({
    success: true,
    message: "Logged out successfully",
  });
};
