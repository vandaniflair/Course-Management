
import { Router } from "express";

import {
  getPublicCourses,
  getPublicCourseById,
} from "../controllers/publicCourses.controller";

const router = Router();

// Public routes - no login required.
router.get("/", getPublicCourses);
router.get("/:id", getPublicCourseById);

export default router;
