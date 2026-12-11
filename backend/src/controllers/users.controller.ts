
import { Request, Response } from "express";
import pool from "../config/database";

// GET /api/admin/users
export const getUsers = async (req: Request, res: Response) => {
  try {
    const { role } = req.query;

    // Optional role filter: student or admin
    if (
      role !== undefined &&
      role !== "student" &&
      role !== "admin"
    ) {
      return res.status(400).json({
        message: "Invalid user role",
      });
    }

    let query = `
      SELECT
        id,
        full_name,
        email,
        role,
        created_at,
        updated_at
      FROM users
    `;

    const values: string[] = [];

    if (role) {
      query += " WHERE role = $1";
      values.push(role as string);
    }

    query += " ORDER BY created_at DESC";

    const result = await pool.query(query, values);

    return res.status(200).json({
      message: "Users fetched successfully",
      total: result.rows.length,
      users: result.rows,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};


// Get one student's details

export const getStudentById = async (
  req: Request,
  res: Response
) => {
  try {
    const studentId = Number(req.params.id);

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({
        message: "Invalid student ID",
      });
    }

    // Fetch student information
    const studentResult = await pool.query(
      `SELECT id, full_name, email, role, created_at, updated_at
       FROM users
       WHERE id = $1 AND role = $2`,
      [studentId, "student"]
    );

    if (studentResult.rows.length === 0) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    // Fetch courses enrolled by this student
    const coursesResult = await pool.query(
      `SELECT
          e.id AS enrollment_id,
          e.status AS enrollment_status,
          e.enrolled_at,
          c.id AS course_id,
          c.title,
          c.description,
          c.price,
          c.category,
          c.image
       FROM enrollments e
       INNER JOIN courses c ON e.course_id = c.id
       WHERE e.user_id = $1
       ORDER BY e.enrolled_at DESC`,
      [studentId]
    );

    return res.status(200).json({
      message: "Student details fetched successfully",
      student: {
        ...studentResult.rows[0],
        enrolled_courses: coursesResult.rows,
      },
    });
  } catch (error) {
    console.error("Get student details error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
