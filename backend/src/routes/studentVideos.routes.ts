
import { Router } from "express";

import {
  getStudentCourseVideos,
  streamStudentVideo,
} from "../controllers/studentVideos.controller";

import { authenticateToken } from "../middleware/auth.middleware";

const router = Router();

// All student video routes require login.
router.use(authenticateToken);

// Get published lessons for a course.
router.get("/courses/:id/videos", getStudentCourseVideos);

// Stream an uploaded video.
router.get("/videos/file/:filename", streamStudentVideo);

export default router;
