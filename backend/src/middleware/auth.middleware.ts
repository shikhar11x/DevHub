import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters");
  }

  return secret;
};

export const requireAuth: RequestHandler = (req, res, next) => {
  try {
    const token = req.cookies?.devhub_session;

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const decoded = jwt.verify(token, getJwtSecret());

    if (typeof decoded === "string" || !decoded.sub) {
      res.status(401).json({
        success: false,
        message: "Invalid session",
      });
      return;
    }

    res.locals.userId = decoded.sub;
    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired session",
    });
  }
};