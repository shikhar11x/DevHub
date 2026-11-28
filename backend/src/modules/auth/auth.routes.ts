
import { Router } from "express";
import {
  startGitHubLogin,
  handleGitHubCallback,
  getCurrentUser,
  logout,
} from "./auth.controller";

const router = Router();

router.get("/github", startGitHubLogin);
router.get("/github/callback", handleGitHubCallback);
router.get("/me", getCurrentUser);
router.post("/logout", logout);

export default router;
