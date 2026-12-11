
import { Router } from "express";

import {
  addVideo,
  getAllVideos,
  getVideoById,
  getVideosByCourse,
  updateVideo,
  deleteVideo,
} from "../controllers/videos.controller";

import { uploadVideo } from "../middleware/videoUpload.middleware";

import {
  authenticateToken,
  requireAdmin,
} from "../middleware/auth.middleware";

const router = Router();

// Protect all video management endpoints
router.use(authenticateToken);
router.use(requireAdmin);

// Add video (uploaded file or YouTube/Vimeo URL)
router.post("/", uploadVideo, addVideo);

// Get all videos
router.get("/", getAllVideos);

// Get videos belonging to a course
router.get("/course/:courseId", getVideosByCourse);

// Get video by ID
router.get("/:id", getVideoById);

// Update video
router.put("/:id", uploadVideo, updateVideo);

// Delete video
router.delete("/:id", deleteVideo);

export default router;
