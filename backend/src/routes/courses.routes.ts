
import { Router } from "express";

import {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} from "../controllers/courses.controller";

import {
  authenticateToken,
  requireAdmin,
} from "../middleware/auth.middleware";

const router = Router();

// Protect all course routes.
router.use(authenticateToken);
router.use(requireAdmin);

// Course CRUD routes.
router.get("/", getAllCourses);
router.get("/:id", getCourseById);
router.post("/", createCourse);
router.put("/:id", updateCourse);
router.delete("/:id", deleteCourse);

export default router;
