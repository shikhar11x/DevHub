import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { getRepositories } from "./repositories.controller";

const router = Router();

router.get("/", requireAuth, getRepositories);

export default router;