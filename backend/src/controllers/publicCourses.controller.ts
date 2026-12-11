
import { Request, Response } from "express";
import pool from "../config/database";

// GET /api/courses
// Get all courses for the public course listing page.
export const getPublicCourses = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT
          id,
          title,
          description,
          price,
          category,
          image,
          created_at
       FROM courses
       ORDER BY created_at DESC`
    );

    res.status(200).json({
      message: "Courses fetched successfully",
      total: result.rows.length,
      courses: result.rows,
    });
  } catch (error) {
    console.error("Get public courses error:", error);

    res.status(500).json({
      message: "Failed to fetch courses",
    });
  }
};

// GET /api/courses/:id
// Get a single course.
export const getPublicCourseById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const courseId = Number(req.params.id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      res.status(400).json({
        message: "Invalid course ID",
      });
      return;
    }

    const result = await pool.query(
      `SELECT
          id,
          title,
          description,
          price,
          category,
          image,
          created_at
       FROM courses
       WHERE id = $1`,
      [courseId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({
        message: "Course not found",
      });
      return;
    }

    res.status(200).json({
      message: "Course fetched successfully",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("Get public course error:", error);

    res.status(500).json({
      message: "Failed to fetch course",
    });
  }
};
