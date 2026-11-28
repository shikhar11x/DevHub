
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import {
  getRepositories,
  getRepositoryDetails,
  getRepositoryBranches,
  getRepositoryContents,
  getRepositoryReadme,
} from "./repositories.controller";

const router = Router();

router.use(requireAuth);

router.get("/", getRepositories);

router.get("/:owner/:repo", getRepositoryDetails);
router.get("/:owner/:repo/branches", getRepositoryBranches);
router.get("/:owner/:repo/contents", getRepositoryContents);
router.get("/:owner/:repo/readme", getRepositoryReadme);

export default router;
