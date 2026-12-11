
import type { Response } from "express";
import pool from "../config/database";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";

/**
 * GET /api/admin/courses
 * Get all courses.
 */
export const getAllCourses = async (
  _req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const result = await pool.query(
      `SELECT
        id,
        title,
        description,
        price,
        category,
        image,
        created_by,
        created_at,
        updated_at
       FROM courses
       ORDER BY created_at DESC`
    );

    return res.status(200).json({
      message: "Courses fetched successfully.",
      total: result.rows.length,
      courses: result.rows,
    });
  } catch (error) {
    console.error("Get courses error:", error);
    return res.status(500).json({
      message: "Failed to fetch courses.",
    });
  }
};

/**
 * GET /api/admin/courses/:id
 * Get a single course.
 */
export const getCourseById = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const courseId = Number(req.params.id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        message: "Invalid course ID.",
      });
    }

    const result = await pool.query(
      "SELECT * FROM courses WHERE id = $1",
      [courseId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Course not found.",
      });
    }

    return res.status(200).json({
      message: "Course fetched successfully.",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("Get course error:", error);
    return res.status(500).json({
      message: "Failed to fetch course.",
    });
  }
};

/**
 * POST /api/admin/courses
 * Create a new course.
 */
export const createCourse = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const {
      title,
      description,
      price,
      category,
      image,
    } = req.body;

    if (
      !title?.trim() ||
      !description?.trim() ||
      !category?.trim()
    ) {
      return res.status(400).json({
        message: "Title, description and category are required.",
      });
    }

    const coursePrice = Number(price ?? 0);

    if (!Number.isFinite(coursePrice) || coursePrice < 0) {
      return res.status(400).json({
        message: "Price must be a valid non-negative number.",
      });
    }

    const result = await pool.query(
      `INSERT INTO courses
        (title, description, price, category, image, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        title.trim(),
        description.trim(),
        coursePrice,
        category.trim(),
        image?.trim() || null,
        req.user!.userId,
      ]
    );

    return res.status(201).json({
      message: "Course created successfully.",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("Create course error:", error);
    return res.status(500).json({
      message: "Failed to create course.",
    });
  }
};

/**
 * PUT /api/admin/courses/:id
 * Update an existing course.
 */
export const updateCourse = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const courseId = Number(req.params.id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        message: "Invalid course ID.",
      });
    }

    const {
      title,
      description,
      price,
      category,
      image,
    } = req.body;

    if (
      !title?.trim() ||
      !description?.trim() ||
      !category?.trim()
    ) {
      return res.status(400).json({
        message: "Title, description and category are required.",
      });
    }

    const coursePrice = Number(price);

    if (!Number.isFinite(coursePrice) || coursePrice < 0) {
      return res.status(400).json({
        message: "Price must be a valid non-negative number.",
      });
    }

    const result = await pool.query(
      `UPDATE courses
       SET
         title = $1,
         description = $2,
         price = $3,
         category = $4,
         image = $5,
         updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING *`,
      [
        title.trim(),
        description.trim(),
        coursePrice,
        category.trim(),
        image?.trim() || null,
        courseId,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Course not found.",
      });
    }

    return res.status(200).json({
      message: "Course updated successfully.",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("Update course error:", error);
    return res.status(500).json({
      message: "Failed to update course.",
    });
  }
};

/**
 * DELETE /api/admin/courses/:id
 * Delete a course.
 */
export const deleteCourse = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    const courseId = Number(req.params.id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        message: "Invalid course ID.",
      });
    }

    const result = await pool.query(
      "DELETE FROM courses WHERE id = $1 RETURNING id",
      [courseId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Course not found.",
      });
    }

    return res.status(200).json({
      message: "Course deleted successfully.",
    });
  } catch (error) {
    console.error("Delete course error:", error);
    return res.status(500).json({
      message: "Failed to delete course.",
    });
  }
};
